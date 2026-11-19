/**
 * Calculate profile completion percentage and identify missing fields.
 */

const calculateStudentCompletion = (user) => {
  let score = 0;
  const missing = [];
  const profile = user.studentProfile || {};

  // 1. Full Name (10%)
  if (user.name && user.name.trim().length >= 2) {
    score += 10;
  } else {
    missing.push('Full name');
  }

  // 2. Short Biography (15%)
  if (profile.bio && profile.bio.trim().length >= 10) {
    score += 15;
  } else {
    missing.push('Short biography (at least 10 characters)');
  }

  // 3. University & Department (15%)
  if (profile.university && profile.department) {
    score += 15;
  } else {
    missing.push('University and academic department');
  }

  // 4. Programme & Graduation Year (15%)
  if (profile.programme && profile.graduationYear) {
    score += 15;
  } else {
    missing.push('Degree / Programme and graduation year');
  }

  // 5. Skills (20%)
  if (Array.isArray(profile.skills) && profile.skills.length > 0) {
    score += 20;
  } else {
    missing.push('At least one technical skill tag');
  }

  // 6. Portfolio / Social Links (15%)
  if (profile.portfolioUrl || profile.githubUrl || profile.linkedinUrl) {
    score += 15;
  } else {
    missing.push('At least one portfolio, GitHub, or LinkedIn URL');
  }

  // 7. University Verification (10%)
  if (profile.isVerified || profile.verificationStatus === 'Approved') {
    score += 10;
  } else {
    missing.push('Verified university credentials');
  }

  return {
    percentage: Math.min(100, score),
    missingFields: missing,
  };
};

const calculateBusinessCompletion = (user) => {
  let score = 0;
  const missing = [];
  const profile = user.businessProfile || {};

  if (user.name && user.name.trim().length >= 2) {
    score += 15;
  } else {
    missing.push('Contact person name');
  }

  if (profile.companyName && profile.companyName.trim().length >= 2) {
    score += 20;
  } else {
    missing.push('Company or organization name');
  }

  if (profile.industry && profile.industry.trim().length > 0) {
    score += 15;
  } else {
    missing.push('Industry category');
  }

  if (profile.companySize && profile.companySize.trim().length > 0) {
    score += 15;
  } else {
    missing.push('Company size');
  }

  if (profile.location && profile.location.trim().length > 0) {
    score += 15;
  } else {
    missing.push('Location / Headquarters');
  }

  if (profile.description && profile.description.trim().length >= 10) {
    score += 10;
  } else {
    missing.push('Organization description');
  }

  if (profile.website && profile.website.trim().length > 0) {
    score += 10;
  } else {
    missing.push('Official website URL');
  }

  return {
    percentage: Math.min(100, score),
    missingFields: missing,
  };
};

const calculateUniversityCompletion = (user) => {
  let score = 0;
  const missing = [];
  const profile = user.universityProfile || {};

  if (user.name && user.name.trim().length >= 2) {
    score += 15;
  } else {
    missing.push('Contact officer / faculty verifier name');
  }

  if (profile.institutionName && profile.institutionName.trim().length >= 2) {
    score += 25;
  } else {
    missing.push('Institution name');
  }

  if (profile.institutionCode && profile.institutionCode.trim().length > 0) {
    score += 15;
  } else {
    missing.push('Institution code');
  }

  if (profile.institutionType && profile.institutionType.trim().length > 0) {
    score += 15;
  } else {
    missing.push('Institution type');
  }

  if (profile.department && profile.department.trim().length > 0) {
    score += 15;
  } else {
    missing.push('Academic department / Office');
  }

  if (profile.location || profile.description) {
    score += 15;
  } else {
    missing.push('Location or institution overview');
  }

  return {
    percentage: Math.min(100, score),
    missingFields: missing,
  };
};

module.exports = {
  calculateStudentCompletion,
  calculateBusinessCompletion,
  calculateUniversityCompletion,
};
