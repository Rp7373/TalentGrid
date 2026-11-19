const mongoose = require('mongoose');
const { User, VerificationRequest } = require('../models');

/**
 * List all verified & authorized universities available for student verification.
 * Route: GET /api/verification/universities
 * Access: Private (All authenticated users)
 */
const getAuthorizedUniversities = async (req, res, next) => {
  try {
    const universities = await User.find({
      role: 'university',
      status: 'active',
      'universityProfile.isAuthorized': true,
    })
      .select('name email universityProfile')
      .sort({ 'universityProfile.institutionName': 1 });

    const formatted = universities.map((u) => ({
      _id: u._id,
      institutionName: u.universityProfile?.institutionName || u.name,
      institutionCode: u.universityProfile?.institutionCode || '',
      institutionType: u.universityProfile?.institutionType || '',
      department: u.universityProfile?.department || '',
      facultyName: u.universityProfile?.facultyName || u.name,
      location: u.universityProfile?.location || '',
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      universities: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit a student verification request.
 * Route: POST /api/verification/requests
 * Access: Private (Student only)
 */
const submitVerificationRequest = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    // Check if student already has a pending verification request
    const existingPending = await VerificationRequest.findOne({
      student: studentId,
      status: 'Pending',
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active pending verification request. Please wait for your university to review it.',
        request: existingPending,
      });
    }

    // Check if student is already verified
    const currentUser = await User.findById(studentId);
    if (currentUser?.studentProfile?.isVerified) {
      return res.status(409).json({
        success: false,
        message: 'Your student credentials are already verified by your university.',
      });
    }

    const {
      universityId,
      institutionName,
      registrationNumber,
      programme,
      department,
      admissionYear,
      graduationYear,
    } = req.body;

    // Resolve target university account by stable ObjectId or institution name lookup
    let targetUniversity = null;

    if (universityId && mongoose.Types.ObjectId.isValid(universityId)) {
      targetUniversity = await User.findOne({
        _id: universityId,
        role: 'university',
        status: 'active',
      });
    } else if (institutionName && institutionName.trim()) {
      targetUniversity = await User.findOne({
        role: 'university',
        status: 'active',
        'universityProfile.institutionName': {
          $regex: new RegExp(`^${institutionName.trim()}$`, 'i'),
        },
      });
    }

    if (!targetUniversity) {
      return res.status(400).json({
        success: false,
        message: 'The selected institution could not be found or has not registered on TalentGrid.',
      });
    }

    // Enforce that target university must be authorized by administration
    if (!targetUniversity.universityProfile?.isAuthorized) {
      return res.status(400).json({
        success: false,
        message: `The institution "${targetUniversity.universityProfile?.institutionName || targetUniversity.name}" is pending administrative authorization and cannot receive verification requests yet.`,
      });
    }

    const resolvedInstitutionName = targetUniversity.universityProfile?.institutionName || targetUniversity.name;

    const request = await VerificationRequest.create({
      student: studentId,
      studentName: req.user.name,
      studentEmail: req.user.email,
      university: targetUniversity._id, // Stable database reference
      institutionName: resolvedInstitutionName, // Display snapshot
      registrationNumber: registrationNumber.trim(),
      programme: programme.trim(),
      department: department.trim(),
      admissionYear: Number(admissionYear),
      graduationYear: Number(graduationYear),
      status: 'Pending',
    });

    // Update user profile cache
    if (!currentUser.studentProfile) {
      currentUser.studentProfile = {};
    }
    currentUser.studentProfile.university = resolvedInstitutionName;
    currentUser.studentProfile.registrationNumber = registrationNumber.trim();
    currentUser.studentProfile.department = department.trim();
    currentUser.studentProfile.programme = programme.trim();
    currentUser.studentProfile.admissionYear = Number(admissionYear);
    currentUser.studentProfile.graduationYear = Number(graduationYear);
    currentUser.studentProfile.verificationStatus = 'Pending';
    currentUser.studentProfile.isVerified = false;
    currentUser.studentProfile.verificationRejectionReason = '';
    await currentUser.save();

    res.status(201).json({
      success: true,
      message: 'Verification request submitted successfully to your university.',
      request,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve all verification requests submitted by the authenticated student.
 * Route: GET /api/verification/requests/me
 * Access: Private (Student only)
 */
const getMyVerificationRequests = async (req, res, next) => {
  try {
    const requests = await VerificationRequest.find({ student: req.user._id })
      .populate('university', 'name universityProfile.institutionName universityProfile.department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve pending verification requests for the authenticated university verifier.
 * Route: GET /api/verification/requests/pending
 * Access: Private (Authorized University only)
 */
const getPendingRequests = async (req, res, next) => {
  try {
    // Enforce university authorization on backend
    if (!req.user.universityProfile?.isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Your university account has not been authorized for student verification. Please contact administration.',
      });
    }

    // Query strictly by stable university ObjectId reference
    const requests = await VerificationRequest.find({
      university: req.user._id,
      status: 'Pending',
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      institution: req.user.universityProfile?.institutionName || req.user.name,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve all verification requests for the authenticated university verifier.
 * Route: GET /api/verification/requests
 * Access: Private (Authorized University only)
 */
const getAllUniversityRequests = async (req, res, next) => {
  try {
    // Enforce university authorization on backend
    if (!req.user.universityProfile?.isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Your university account has not been authorized for student verification.',
      });
    }

    const query = { university: req.user._id };

    if (req.query.status && ['Pending', 'Approved', 'Rejected'].includes(req.query.status)) {
      query.status = req.query.status;
    }

    const requests = await VerificationRequest.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      institution: req.user.universityProfile?.institutionName || req.user.name,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve single verification request by ID.
 * Route: GET /api/verification/requests/:id
 * Access: Private (Student owner or assigned authorized University verifier)
 */
const getRequestById = async (req, res, next) => {
  try {
    const request = await VerificationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    const isStudentOwner =
      req.user.role === 'student' &&
      request.student.toString() === req.user._id.toString();

    const isAssignedUniversity =
      req.user.role === 'university' &&
      request.university.toString() === req.user._id.toString();

    const isAdmin = req.user.role === 'admin';

    // Check authorization status if university is accessing
    if (isAssignedUniversity && !req.user.universityProfile?.isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Your university account is not authorized to access verification records.',
      });
    }

    if (!isStudentOwner && !isAssignedUniversity && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not authorized to view this verification record.',
      });
    }

    res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid verification request ID format.' });
    }
    next(error);
  }
};

/**
 * Approve a student verification request.
 * Route: PATCH /api/verification/requests/:id/approve
 * Access: Private (Assigned Authorized University only)
 */
const approveVerificationRequest = async (req, res, next) => {
  try {
    // 1. Enforce university authorization on backend
    if (!req.user.universityProfile?.isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Your university account has not been authorized for student verification.',
      });
    }

    const request = await VerificationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    // 2. Enforce strict database reference match (not name comparison)
    if (request.university.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot process verification requests belonging to another institution.',
      });
    }

    // 3. Prevent re-processing already decided requests
    if (request.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve request: This verification request has already been ${request.status.toLowerCase()}.`,
      });
    }

    // 4. Update request document
    request.status = 'Approved';
    request.reviewedBy = req.user._id;
    request.reviewedByName = req.user.name;
    request.reviewedAt = new Date();
    request.rejectionReason = '';
    await request.save();

    // 5. Update student user record
    const studentUser = await User.findById(request.student);
    if (studentUser) {
      if (!studentUser.studentProfile) {
        studentUser.studentProfile = {};
      }
      studentUser.studentProfile.isVerified = true;
      studentUser.studentProfile.verificationStatus = 'Approved';
      studentUser.studentProfile.verifiedAt = new Date();
      studentUser.studentProfile.verifiedBy = req.user._id;
      studentUser.studentProfile.verificationRejectionReason = '';
      await studentUser.save();
    }

    res.status(200).json({
      success: true,
      message: `Student verification for ${request.studentName} has been approved successfully.`,
      request,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid verification request ID format.' });
    }
    next(error);
  }
};

/**
 * Reject a student verification request with mandatory reason.
 * Route: PATCH /api/verification/requests/:id/reject
 * Access: Private (Assigned Authorized University only)
 */
const rejectVerificationRequest = async (req, res, next) => {
  try {
    // 1. Enforce university authorization on backend
    if (!req.user.universityProfile?.isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Your university account has not been authorized for student verification.',
      });
    }

    const { reason } = req.body;
    const request = await VerificationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    // 2. Enforce strict database reference match (not name comparison)
    if (request.university.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot process verification requests belonging to another institution.',
      });
    }

    // 3. Prevent re-processing already decided requests
    if (request.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject request: This verification request has already been ${request.status.toLowerCase()}.`,
      });
    }

    // 4. Update request document
    request.status = 'Rejected';
    request.rejectionReason = reason.trim();
    request.reviewedBy = req.user._id;
    request.reviewedByName = req.user.name;
    request.reviewedAt = new Date();
    await request.save();

    // 5. Update student user record
    const studentUser = await User.findById(request.student);
    if (studentUser) {
      if (!studentUser.studentProfile) {
        studentUser.studentProfile = {};
      }
      studentUser.studentProfile.isVerified = false;
      studentUser.studentProfile.verificationStatus = 'Rejected';
      studentUser.studentProfile.verificationRejectionReason = reason.trim();
      await studentUser.save();
    }

    res.status(200).json({
      success: true,
      message: `Verification request for ${request.studentName} has been rejected.`,
      request,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid verification request ID format.' });
    }
    next(error);
  }
};

module.exports = {
  getAuthorizedUniversities,
  submitVerificationRequest,
  getMyVerificationRequests,
  getPendingRequests,
  getAllUniversityRequests,
  getRequestById,
  approveVerificationRequest,
  rejectVerificationRequest,
};
