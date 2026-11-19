const { User, VerificationRequest } = require('../models');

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
      institutionName,
      registrationNumber,
      programme,
      department,
      admissionYear,
      graduationYear,
    } = req.body;

    const request = await VerificationRequest.create({
      student: studentId,
      studentName: req.user.name,
      studentEmail: req.user.email,
      institutionName: institutionName.trim(),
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
    currentUser.studentProfile.university = institutionName.trim();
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
      message: 'Verification request submitted successfully. Your institution will review your submission.',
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
 * Retrieve pending verification requests for the authenticated university verifier's institution.
 * Route: GET /api/verification/requests/pending
 * Access: Private (University only)
 */
const getPendingRequests = async (req, res, next) => {
  try {
    const institutionName = req.user.universityProfile?.institutionName?.trim();

    if (!institutionName) {
      return res.status(400).json({
        success: false,
        message: 'Please set your institution name in your university profile before viewing verification requests.',
      });
    }

    const requests = await VerificationRequest.find({
      institutionName: { $regex: new RegExp(`^${institutionName}$`, 'i') },
      status: 'Pending',
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      institution: institutionName,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve all verification requests (Pending, Approved, Rejected) for the authenticated university.
 * Route: GET /api/verification/requests
 * Access: Private (University only)
 */
const getAllUniversityRequests = async (req, res, next) => {
  try {
    const institutionName = req.user.universityProfile?.institutionName?.trim();

    if (!institutionName) {
      return res.status(400).json({
        success: false,
        message: 'Please configure your institution name in your university profile.',
      });
    }

    const query = {
      institutionName: { $regex: new RegExp(`^${institutionName}$`, 'i') },
    };

    if (req.query.status && ['Pending', 'Approved', 'Rejected'].includes(req.query.status)) {
      query.status = req.query.status;
    }

    const requests = await VerificationRequest.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      institution: institutionName,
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
 * Access: Private (Student owner or matching University verifier)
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

    // Role-based authorization check
    const isOwner = req.user.role === 'student' && request.student.toString() === req.user._id.toString();
    const isMatchingUniversity =
      req.user.role === 'university' &&
      req.user.universityProfile?.institutionName &&
      request.institutionName.toLowerCase() === req.user.universityProfile.institutionName.toLowerCase();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isMatchingUniversity && !isAdmin) {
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
 * Access: Private (University only)
 */
const approveVerificationRequest = async (req, res, next) => {
  try {
    const request = await VerificationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    const verifierInstitution = req.user.universityProfile?.institutionName?.trim();
    if (!verifierInstitution) {
      return res.status(400).json({
        success: false,
        message: 'Your university profile must have an institution name to process verification requests.',
      });
    }

    // Enforce institutional boundary
    if (request.institutionName.toLowerCase() !== verifierInstitution.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You belong to "${verifierInstitution}" and cannot process requests for "${request.institutionName}".`,
      });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve request: This verification request is already ${request.status}.`,
      });
    }

    // Update request document
    request.status = 'Approved';
    request.reviewedBy = req.user._id;
    request.reviewedByName = req.user.name;
    request.reviewedAt = new Date();
    request.rejectionReason = '';
    await request.save();

    // Update student user profile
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
 * Access: Private (University only)
 */
const rejectVerificationRequest = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const request = await VerificationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    const verifierInstitution = req.user.universityProfile?.institutionName?.trim();
    if (!verifierInstitution) {
      return res.status(400).json({
        success: false,
        message: 'Your university profile must have an institution name to process verification requests.',
      });
    }

    // Enforce institutional boundary
    if (request.institutionName.toLowerCase() !== verifierInstitution.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You belong to "${verifierInstitution}" and cannot process requests for "${request.institutionName}".`,
      });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject request: This verification request is already ${request.status}.`,
      });
    }

    // Update request document
    request.status = 'Rejected';
    request.rejectionReason = reason.trim();
    request.reviewedBy = req.user._id;
    request.reviewedByName = req.user.name;
    request.reviewedAt = new Date();
    await request.save();

    // Update student user profile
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
  submitVerificationRequest,
  getMyVerificationRequests,
  getPendingRequests,
  getAllUniversityRequests,
  getRequestById,
  approveVerificationRequest,
  rejectVerificationRequest,
};
