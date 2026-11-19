const { User, VerificationRequest } = require('../models');
const {
  calculateStudentCompletion,
  calculateBusinessCompletion,
  calculateUniversityCompletion,
} = require('../utils/profileCompletion');

/**
 * Retrieve authenticated student's profile with completion metrics.
 * Route: GET /api/profiles/student/me
 * Access: Private (Student only)
 */
const getStudentProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const completion = calculateStudentCompletion(user);

    res.status(200).json({
      success: true,
      user: user.toJSON(),
      completion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update authenticated student's profile.
 * Route: PUT /api/profiles/student/me
 * Access: Private (Student only)
 */
const updateStudentProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      name,
      university,
      department,
      programme,
      admissionYear,
      graduationYear,
      skills,
      bio,
      profilePhoto,
      githubUrl,
      portfolioUrl,
      linkedinUrl,
    } = req.body;

    // Update root fields
    if (name && name.trim()) {
      user.name = name.trim();
    }

    // Ensure studentProfile object exists
    if (!user.studentProfile) {
      user.studentProfile = {};
    }

    // Update permitted studentProfile subfields
    if (university !== undefined) user.studentProfile.university = university.trim();
    if (department !== undefined) user.studentProfile.department = department.trim();
    if (programme !== undefined) user.studentProfile.programme = programme.trim();
    if (admissionYear !== undefined) user.studentProfile.admissionYear = admissionYear ? Number(admissionYear) : undefined;
    if (graduationYear !== undefined) user.studentProfile.graduationYear = graduationYear ? Number(graduationYear) : undefined;
    if (bio !== undefined) user.studentProfile.bio = bio.trim();
    if (profilePhoto !== undefined) user.studentProfile.profilePhoto = profilePhoto.trim();
    if (githubUrl !== undefined) user.studentProfile.githubUrl = githubUrl.trim();
    if (portfolioUrl !== undefined) user.studentProfile.portfolioUrl = portfolioUrl.trim();
    if (linkedinUrl !== undefined) user.studentProfile.linkedinUrl = linkedinUrl.trim();

    // Update skills array if provided
    if (Array.isArray(skills)) {
      user.studentProfile.skills = skills.map((s) => String(s).trim()).filter(Boolean);
    }

    // Important: Verification fields (isVerified, verificationStatus) cannot be altered here
    await user.save();

    const completion = calculateStudentCompletion(user);

    res.status(200).json({
      success: true,
      message: 'Student profile updated successfully.',
      user: user.toJSON(),
      completion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve authenticated business's profile with completion metrics.
 * Route: GET /api/profiles/business/me
 * Access: Private (Business only)
 */
const getBusinessProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const completion = calculateBusinessCompletion(user);

    res.status(200).json({
      success: true,
      user: user.toJSON(),
      completion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update authenticated business's organization profile.
 * Route: PUT /api/profiles/business/me
 * Access: Private (Business only)
 */
const updateBusinessProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      name, // Contact person name
      companyName,
      industry,
      companySize,
      website,
      description,
      location,
      logoUrl,
    } = req.body;

    if (name && name.trim()) {
      user.name = name.trim();
    }

    if (!user.businessProfile) {
      user.businessProfile = {};
    }

    if (companyName !== undefined) user.businessProfile.companyName = companyName.trim();
    if (name !== undefined) user.businessProfile.contactPerson = name.trim();
    if (industry !== undefined) user.businessProfile.industry = industry.trim();
    if (companySize !== undefined) user.businessProfile.companySize = companySize.trim();
    if (website !== undefined) user.businessProfile.website = website.trim();
    if (description !== undefined) user.businessProfile.description = description.trim();
    if (location !== undefined) user.businessProfile.location = location.trim();
    if (logoUrl !== undefined) user.businessProfile.logoUrl = logoUrl.trim();

    await user.save();

    const completion = calculateBusinessCompletion(user);

    res.status(200).json({
      success: true,
      message: 'Organization profile updated successfully.',
      user: user.toJSON(),
      completion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve authenticated university's institution profile with completion metrics and pending request count.
 * Route: GET /api/profiles/university/me
 * Access: Private (University only)
 */
const getUniversityProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const completion = calculateUniversityCompletion(user);
    const institutionName = user.universityProfile?.institutionName || '';

    // Count pending requests for this institution
    let pendingRequestsCount = 0;
    if (institutionName) {
      pendingRequestsCount = await VerificationRequest.countDocuments({
        institutionName: { $regex: new RegExp(`^${institutionName.trim()}$`, 'i') },
        status: 'Pending',
      });
    }

    res.status(200).json({
      success: true,
      user: user.toJSON(),
      completion,
      pendingRequestsCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update authenticated university's institutional profile.
 * Route: PUT /api/profiles/university/me
 * Access: Private (University only)
 */
const updateUniversityProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      name, // Verifier / faculty name
      institutionName,
      institutionCode,
      institutionType,
      department,
      website,
      location,
      description,
    } = req.body;

    if (name && name.trim()) {
      user.name = name.trim();
    }

    if (!user.universityProfile) {
      user.universityProfile = {};
    }

    if (institutionName !== undefined) user.universityProfile.institutionName = institutionName.trim();
    if (institutionCode !== undefined) user.universityProfile.institutionCode = institutionCode.trim();
    if (institutionType !== undefined) user.universityProfile.institutionType = institutionType.trim();
    if (department !== undefined) user.universityProfile.department = department.trim();
    if (name !== undefined) {
      user.universityProfile.facultyName = name.trim();
      user.universityProfile.contactPerson = name.trim();
    }
    if (website !== undefined) user.universityProfile.website = website.trim();
    if (location !== undefined) user.universityProfile.location = location.trim();
    if (description !== undefined) user.universityProfile.description = description.trim();

    await user.save();

    const completion = calculateUniversityCompletion(user);

    res.status(200).json({
      success: true,
      message: 'Institutional profile updated successfully.',
      user: user.toJSON(),
      completion,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  getBusinessProfile,
  updateBusinessProfile,
  getUniversityProfile,
  updateUniversityProfile,
};
