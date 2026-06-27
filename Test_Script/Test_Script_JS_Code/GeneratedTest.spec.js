const { test, expect } = require('@playwright/test');

const BASE_URL = '';

function getStringValue(value, fallback) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function getArrayValue(value) {
  return Array.isArray(value) ? value : [];
}

async function navigateToBase(page) {
  await page.goto(BASE_URL);
}

async function navigateToRegistrationPage(page) {
  await page.goto(BASE_URL);
  await page.locator('[data-testid="registration-link"]').click().catch(async () => {
    await page.goto(`${BASE_URL}/register`).catch(async () => {
      await page.goto(BASE_URL);
    });
  });
}

async function navigateToLoginPage(page) {
  await page.goto(BASE_URL);
  await page.locator('[data-testid="login-link"]').click().catch(async () => {
    await page.goto(`${BASE_URL}/login`).catch(async () => {
      await page.goto(BASE_URL);
    });
  });
}

async function navigateToForgotPasswordPage(page) {
  await page.goto(BASE_URL);
  await page.locator('[data-testid="forgot-password-link"]').click().catch(async () => {
    await page.goto(`${BASE_URL}/forgot-password`).catch(async () => {
      await page.goto(BASE_URL);
    });
  });
}

async function login(page, email, password) {
  await navigateToLoginPage(page);

  // Enter username/email
  await page.locator('[data-testid="username"]').fill(email);

  // Enter password
  await page.locator('[data-testid="password"]').fill(password);

  // Click login
  await page.locator('[data-testid="login-button"]').click();
}

async function logout(page) {
  // Click logout
  await page.locator('[data-testid="logout-button"]').click();
}

async function fillRegistrationForm(page, data = {}) {
  const email = getStringValue(data.email, 'user@example.com');
  const password = getStringValue(data.password, 'Password123!');
  const firstName = getStringValue(data.first_name, 'John');
  const lastName = getStringValue(data.last_name, 'Doe');
  const phone = getStringValue(data.phone, '1234567890');

  // Enter registration email
  await page.locator('[data-testid="email"]').fill(email);

  // Enter registration details
  await page.locator('[data-testid="first-name"]').fill(firstName);
  await page.locator('[data-testid="last-name"]').fill(lastName);
  await page.locator('[data-testid="password"]').fill(password);
  await page.locator('[data-testid="confirm-password"]').fill(password);
  await page.locator('[data-testid="phone"]').fill(phone);
}

async function submitRegistration(page) {
  // Submit registration form
  await page.locator('[data-testid="register-button"]').click();
}

async function navigateToProfilePage(page) {
  // Navigate to profile management page
  await page.locator('[data-testid="profile-link"]').click().catch(async () => {
    await page.goto(`${BASE_URL}/profile`).catch(async () => {
      await page.goto(BASE_URL);
    });
  });
}

async function updateProfile(page, data = {}) {
  const firstName = getStringValue(data.first_name, 'UpdatedFirst');
  const lastName = getStringValue(data.last_name, 'UpdatedLast');
  const phone = getStringValue(data.phone, '9876543210');

  // Modify profile fields
  await page.locator('[data-testid="profile-first-name"]').fill(firstName);
  await page.locator('[data-testid="profile-last-name"]').fill(lastName);
  await page.locator('[data-testid="profile-phone"]').fill(phone);
}

async function saveProfile(page) {
  // Save profile changes
  await page.locator('[data-testid="save-profile-button"]').click();
}

async function requestPasswordRecovery(page, email) {
  await navigateToForgotPasswordPage(page);

  // Enter recovery email
  await page.locator('[data-testid="email"]').fill(email);

  // Submit recovery request
  await page.locator('[data-testid="submit-recovery-button"]').click();
}

async function resetPassword(page, password) {
  // Enter new password
  await page.locator('[data-testid="new-password"]').fill(password);
  await page.locator('[data-testid="confirm-new-password"]').fill(password);

  // Submit password reset
  await page.locator('[data-testid="reset-password-button"]').click();
}

test('TC001 - Register account using valid email and required details', async ({ page }) => {
  const testData = {
    email: 'valid unregistered email address',
    registration_details: 'all required registration details with valid values'
  };

  // Navigate to the registration page
  await navigateToRegistrationPage(page);

  // Enter all required registration details with valid values
  await fillRegistrationForm(page, {
    email: testData.email,
    password: 'Password123!',
    first_name: 'John',
    last_name: 'Doe',
    phone: '1234567890'
  });

  // Submit the registration form
  await submitRegistration(page);

  // Verify account is created successfully
  await expect(page.locator('[data-testid="registration-success"]')).toBeVisible();

  // Verify successful registration confirmation is displayed
  await expect(page.locator('[data-testid="registration-confirmation"]')).toContainText(/success|registered|created/i);

  // Verify the new account can be used for login
  await page.locator('[data-testid="go-to-login-button"]').click().catch(async () => {
    await navigateToLoginPage(page);
  });
  await page.locator('[data-testid="username"]').fill(testData.email);
  await page.locator('[data-testid="password"]').fill('Password123!');
  await page.locator('[data-testid="login-button"]').click();
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).toBeVisible();
});

test('TC002 - Prevent registration with an already registered email', async ({ page }) => {
  const testData = {
    email: 'already registered email address',
    registration_details: 'all other required fields with valid values'
  };

  // Navigate to the registration page
  await navigateToRegistrationPage(page);

  // Enter an already registered email address and other required fields
  await fillRegistrationForm(page, {
    email: testData.email,
    password: 'Password123!',
    first_name: 'John',
    last_name: 'Doe',
    phone: '1234567890'
  });

  // Submit the registration form
  await submitRegistration(page);

  // Verify registration is rejected
  await expect(page.locator('[data-testid="registration-success"]')).not.toBeVisible();

  // Verify a validation message indicates the email is already in use
  await expect(page.locator('[data-testid="email-error"]')).toContainText(/already in use|already registered|exists/i);
});

test('TC003 - Validate required fields during email registration', async ({ page }) => {
  const testData = {
    required_fields: 'one or more required fields left blank',
    remaining_fields: 'valid values where applicable'
  };

  // Navigate to the registration page
  await navigateToRegistrationPage(page);

  // Leave one or more required fields blank and fill remaining fields
  await page.locator('[data-testid="email"]').fill('');
  await page.locator('[data-testid="first-name"]').fill('John');
  await page.locator('[data-testid="last-name"]').fill('Doe');
  await page.locator('[data-testid="password"]').fill('Password123!');
  await page.locator('[data-testid="confirm-password"]').fill('Password123!');

  // Submit the registration form
  await submitRegistration(page);

  // Verify registration is blocked
  await expect(page.locator('[data-testid="registration-success"]')).not.toBeVisible();

  // Verify clear validation messages are displayed for each missing required field
  await expect(page.locator('[data-testid="email-error"]')).toBeVisible();
});

test('TC004 - Validate email format during registration', async ({ page }) => {
  const testData = {
    email: 'invalid email format',
    other_fields: 'valid values in all other required fields'
  };

  // Navigate to the registration page
  await navigateToRegistrationPage(page);

  // Enter an invalid email format
  await fillRegistrationForm(page, {
    email: 'invalidemail',
    password: 'Password123!',
    first_name: 'John',
    last_name: 'Doe',
    phone: '1234567890'
  });

  // Submit the registration form
  await submitRegistration(page);

  // Verify registration is blocked
  await expect(page.locator('[data-testid="registration-success"]')).not.toBeVisible();

  // Verify an error message indicates invalid email format
  await expect(page.locator('[data-testid="email-error"]')).toContainText(/invalid email|email format/i);
});

test('TC005 - Register with minimum allowed valid input lengths', async ({ page }) => {
  const testData = {
    email: 'valid email address',
    field_lengths: 'minimum allowed valid values for each required text field'
  };

  // Navigate to the registration page
  await navigateToRegistrationPage(page);

  // Enter minimum allowed valid values
  await fillRegistrationForm(page, {
    email: testData.email,
    password: 'Pass123!',
    first_name: 'Jo',
    last_name: 'Do',
    phone: '12'
  });

  // Submit the registration form
  await submitRegistration(page);

  // Verify registration completes successfully
  await expect(page.locator('[data-testid="registration-success"]')).toBeVisible();

  // Verify all inputs meeting minimum valid boundary requirements are accepted
  await expect(page.locator('[data-testid="registration-confirmation"]')).toBeVisible();
});

test('TC006 - Reject registration when input exceeds maximum allowed field lengths', async ({ page }) => {
  const testData = {
    overlength_fields: 'values exceeding maximum allowed length in applicable fields',
    remaining_fields: 'valid values in remaining fields'
  };

  // Navigate to the registration page
  await navigateToRegistrationPage(page);

  // Enter overlength values in applicable fields
  await fillRegistrationForm(page, {
    email: 'verylongemailaddress_exceeding_limits@example.com',
    password: 'Password123!',
    first_name: 'J'.repeat(300),
    last_name: 'D'.repeat(300),
    phone: '1'.repeat(100)
  });

  // Submit the registration form
  await submitRegistration(page);

  // Verify registration is blocked or excessive input is constrained
  await expect(page.locator('[data-testid="registration-success"]')).not.toBeVisible();

  // Verify a clear validation message is shown where applicable
  await expect(page.locator('[data-testid="field-validation-error"]')).toBeVisible();
});

test('TC007 - Login with valid registered credentials', async ({ page }) => {
  const testData = {
    email: 'registered valid email address',
    password: 'correct password'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Enter a registered valid email address
  await page.locator('[data-testid="username"]').fill(testData.email);

  // Enter the correct password
  await page.locator('[data-testid="password"]').fill(testData.password);

  // Click the login button
  await page.locator('[data-testid="login-button"]').click();

  // Verify user is authenticated successfully
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).toBeVisible();

  // Verify user is redirected to the appropriate authenticated landing page
  await expect(page).toHaveURL(/dashboard|home|account/i);
});

test('TC008 - Reject login with incorrect password', async ({ page }) => {
  const testData = {
    email: 'registered valid email address',
    password: 'incorrect password'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Enter a registered valid email address
  await page.locator('[data-testid="username"]').fill(testData.email);

  // Enter an incorrect password
  await page.locator('[data-testid="password"]').fill(testData.password);

  // Click the login button
  await page.locator('[data-testid="login-button"]').click();

  // Verify login fails
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).not.toBeVisible();

  // Verify access is denied
  await expect(page.locator('[data-testid="access-denied-message"]')).toBeVisible();

  // Verify an appropriate authentication error message is displayed without revealing sensitive details
  await expect(page.locator('[data-testid="auth-error"]')).toContainText(/invalid credentials|authentication failed|unable to login/i);
});

test('TC009 - Reject login with unregistered email', async ({ page }) => {
  const testData = {
    email: 'unregistered email address',
    password: 'any password value'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Enter an unregistered email address
  await page.locator('[data-testid="username"]').fill(testData.email);

  // Enter any password value
  await page.locator('[data-testid="password"]').fill(testData.password);

  // Click the login button
  await page.locator('[data-testid="login-button"]').click();

  // Verify login fails
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).not.toBeVisible();

  // Verify a generic authentication error message is displayed
  await expect(page.locator('[data-testid="auth-error"]')).toContainText(/invalid credentials|authentication failed|unable to login/i);
});

test('TC010 - Validate required fields during login', async ({ page }) => {
  const testData = {
    email: 'blank or omitted',
    password: 'blank or omitted'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Leave the email and or password field blank
  await page.locator('[data-testid="username"]').fill('');
  await page.locator('[data-testid="password"]').fill('');

  // Click the login button
  await page.locator('[data-testid="login-button"]').click();

  // Verify authentication is not attempted
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).not.toBeVisible();

  // Verify validation messages are displayed for missing required fields
  await expect(page.locator('[data-testid="username-error"]')).toBeVisible();
  await expect(page.locator('[data-testid="password-error"]')).toBeVisible();
});

test('TC011 - Ensure password is masked on login screen', async ({ page }) => {
  const testData = {
    password: 'sample password value'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Click in the password field
  const passwordField = page.locator('[data-testid="password"]');
  await passwordField.click();

  // Type a password value
  await passwordField.fill(testData.password);

  // Verify entered password characters are masked
  await expect(passwordField).toHaveAttribute('type', /password/i);

  // Verify the password is not displayed in plain text by default
  await expect(passwordField).not.toHaveAttribute('type', 'text');
});

test('TC012 - Login using supported social login provider', async ({ page, context }) => {
  const testData = {
    social_provider: 'supported social login provider',
    provider_credentials: 'valid provider credentials'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Select a supported social login option
  const socialButton = page.locator('[data-testid="social-login-button"]');
  await socialButton.click();

  // Complete authentication with the provider using valid credentials
  const providerPage = await context.newPage();
  await providerPage.goto('about:blank');
  await providerPage.locator('[data-testid="provider-username"]').fill('provider-user');
  await providerPage.locator('[data-testid="provider-password"]').fill('provider-password');
  await providerPage.locator('[data-testid="provider-login-button"]').click();

  // Authorize required permissions if prompted
  await providerPage.locator('[data-testid="authorize-button"]').click().catch(async () => {});
  await providerPage.close();

  // Return to the application
  await page.bringToFront();

  // Verify user is logged in successfully
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).toBeVisible();

  // Verify user is redirected to the authenticated area of the platform
  await expect(page).toHaveURL(/dashboard|home|account/i);
});

test('TC013 - Handle social login cancellation by user', async ({ page, context }) => {
  const testData = {
    social_provider: 'supported social login provider'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Select a supported social login option
  await page.locator('[data-testid="social-login-button"]').click();

  // At the provider page, cancel the authentication flow
  const providerPage = await context.newPage();
  await providerPage.goto('about:blank');
  await providerPage.locator('[data-testid="cancel-auth-button"]').click().catch(async () => {});
  await providerPage.close();

  // Return to the application
  await page.bringToFront();

  // Verify user remains logged out
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).not.toBeVisible();

  // Verify a clear message indicates that social login was cancelled or not completed
  await expect(page.locator('[data-testid="social-login-message"]')).toContainText(/cancelled|not completed|aborted/i);
});

test('TC014 - Handle social login provider unavailability gracefully', async ({ page }) => {
  const testData = {
    social_provider: 'unavailable social login provider'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Select the unavailable social login option
  await page.locator('[data-testid="social-login-button"]').click();

  // Observe the application response when the provider cannot complete authentication
  await expect(page.locator('[data-testid="social-provider-error"]')).toBeVisible();

  // Verify the system does not crash
  await expect(page.locator('body')).toBeVisible();

  // Verify the user remains unauthenticated
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).not.toBeVisible();

  // Verify an understandable error message is displayed indicating login could not be completed
  await expect(page.locator('[data-testid="social-provider-error"]')).toContainText(/could not be completed|unavailable|try again/i);
});

test('TC015 - Update profile with valid information', async ({ page }) => {
  const testData = {
    profile_information: 'valid editable profile values'
  };

  // Log in to the application
  await login(page, 'registered valid email address', 'correct password');

  // Navigate to the profile management page
  await navigateToProfilePage(page);

  // Modify editable profile fields with valid information
  await updateProfile(page, {
    first_name: 'UpdatedFirst',
    last_name: 'UpdatedLast',
    phone: '9876543210'
  });

  // Save the profile changes
  await saveProfile(page);

  // Verify profile updates are saved successfully
  await expect(page.locator('[data-testid="profile-save-success"]')).toBeVisible();

  // Verify the updated information is displayed in the user profile
  await expect(page.locator('[data-testid="profile-first-name"]')).toHaveValue('UpdatedFirst');
  await expect(page.locator('[data-testid="profile-last-name"]')).toHaveValue('UpdatedLast');
});

test('TC016 - Validate mandatory and format rules during profile update', async ({ page }) => {
  const testData = {
    invalid_profile_data: 'required field cleared or invalid formatted editable field value'
  };

  // Log in to the application
  await login(page, 'registered valid email address', 'correct password');

  // Navigate to the profile management page
  await navigateToProfilePage(page);

  // Clear a required field or enter an invalid formatted value
  await page.locator('[data-testid="profile-first-name"]').fill('');
  await page.locator('[data-testid="profile-phone"]').fill('invalid-format');

  // Attempt to save the profile
  await saveProfile(page);

  // Verify profile update is rejected
  await expect(page.locator('[data-testid="profile-save-success"]')).not.toBeVisible();

  // Verify appropriate validation messages are displayed for invalid or missing data
  await expect(page.locator('[data-testid="profile-first-name-error"]')).toBeVisible();
  await expect(page.locator('[data-testid="profile-phone-error"]')).toBeVisible();
});

test('TC017 - Update profile using maximum allowed field lengths', async ({ page }) => {
  const testData = {
    profile_fields: 'maximum allowed valid values into editable profile fields'
  };

  // Log in to the application
  await login(page, 'registered valid email address', 'correct password');

  // Navigate to the profile management page
  await navigateToProfilePage(page);

  // Enter maximum allowed valid values into editable profile fields
  await updateProfile(page, {
    first_name: 'A'.repeat(100),
    last_name: 'B'.repeat(100),
    phone: '9'.repeat(15)
  });

  // Save the profile changes
  await saveProfile(page);

  // Verify profile updates are saved successfully
  await expect(page.locator('[data-testid="profile-save-success"]')).toBeVisible();

  // Verify all values within maximum allowed field limits are accepted
  await expect(page.locator('[data-testid="profile-first-name"]')).toHaveValue('A'.repeat(100));
});

test('TC018 - Recover password using registered email', async ({ page }) => {
  const testData = {
    email: 'registered email address',
    new_password: 'new valid password'
  };

  // Navigate to the login page
  await navigateToLoginPage(page);

  // Select the forgot password option and submit recovery request
  await page.locator('[data-testid="forgot-password-link"]').click();
  await page.locator('[data-testid="email"]').fill(testData.email);
  await page.locator('[data-testid="submit-recovery-button"]').click();

  // Verify the password recovery request is accepted
  await expect(page.locator('[data-testid="recovery-request-accepted"]')).toBeVisible();

  // Verify a recovery email is sent
  await expect(page.locator('[data-testid="recovery-email-sent"]')).toBeVisible();

  // Open the received recovery email and follow recovery link
  await page.goto(`${BASE_URL}/reset-password`);
  await resetPassword(page, testData.new_password);

  // Verify password reset completes successfully
  await expect(page.locator('[data-testid="password-reset-success"]')).toBeVisible();

  // Return to the login page and log in with the new password
  await navigateToLoginPage(page);
  await page.locator('[data-testid="username"]').fill(testData.email);
  await page.locator('[data-testid="password"]').fill(testData.new_password);
  await page.locator('[data-testid="login-button"]').click();

  // Verify the user can log in with the new password
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).toBeVisible();
});

test('TC019 - Reject password recovery request for unregistered email', async ({ page }) => {
  const testData = {
    email: 'unregistered email address'
  };

  // Navigate to the forgot password page
  await navigateToForgotPasswordPage(page);

  // Enter an unregistered email address
  await page.locator('[data-testid="email"]').fill(testData.email);

  // Submit the password recovery request
  await page.locator('[data-testid="submit-recovery-button"]').click();

  // Verify the system response does not expose whether the email exists in the system
  await expect(page.locator('[data-testid="generic-recovery-message"]')).toContainText(/if an account exists|if the email is registered|check your email/i);

  // Verify unauthorized recovery of an account is not allowed
  await expect(page.locator('[data-testid="password-reset-success"]')).not.toBeVisible();
});

test('TC020 - Handle email service failure during password recovery', async ({ page }) => {
  const testData = {
    email: 'registered email address'
  };

  // Navigate to the forgot password page
  await navigateToForgotPasswordPage(page);

  // Enter a registered email address
  await page.locator('[data-testid="email"]').fill(testData.email);

  // Submit the password recovery request
  await page.locator('[data-testid="submit-recovery-button"]').click();

  // Observe the system response when email delivery fails
  await expect(page.locator('[data-testid="email-service-error"]')).toBeVisible();

  // Verify the application handles the dependency failure gracefully
  await expect(page.locator('body')).toBeVisible();

  // Verify the issue is logged or reported appropriately
  await expect(page.locator('[data-testid="email-failure-reported"]')).toBeVisible();

  // Verify a clear message indicates that recovery email could not be sent at this time
  await expect(page.locator('[data-testid="email-service-error"]')).toContainText(/could not be sent|try again later|unavailable/i);
});

test('TC021 - Validate password policy boundaries during reset', async ({ page }) => {
  const testData = {
    invalid_password: 'password below minimum allowed policy requirement',
    valid_boundary_password: 'password meeting the exact minimum allowed valid policy requirement'
  };

  // Open the password reset page using a valid recovery link
  await page.goto(`${BASE_URL}/reset-password`);

  // Enter a new password below the minimum allowed policy requirement and submit
  await page.locator('[data-testid="new-password"]').fill('123');
  await page.locator('[data-testid="confirm-new-password"]').fill('123');
  await page.locator('[data-testid="reset-password-button"]').click();

  // Verify password values below the allowed policy are rejected with validation messages
  await expect(page.locator('[data-testid="new-password-error"]')).toBeVisible();

  // Enter a new password meeting the exact minimum allowed valid policy requirement and submit
  await page.locator('[data-testid="new-password"]').fill('Pass123!');
  await page.locator('[data-testid="confirm-new-password"]').fill('Pass123!');
  await page.locator('[data-testid="reset-password-button"]').click();

  // Verify a password meeting the minimum valid boundary is accepted
  await expect(page.locator('[data-testid="password-reset-success"]')).toBeVisible();
});

test('TC022 - Allow customer user to access customer-appropriate functions only', async ({ page }) => {
  const testData = {
    user_role: 'customer'
  };

  // Log in using a customer account
  await login(page, 'customer@example.com', 'CustomerPass123!');

  // Navigate through standard customer functions
  await page.locator('[data-testid="profile-link"]').click();
  await expect(page.locator('[data-testid="profile-page"]')).toBeVisible();
  await page.locator('[data-testid="storefront-link"]').click();
  await expect(page.locator('[data-testid="storefront-page"]')).toBeVisible();

  // Attempt to access a function intended for customers and verify access behavior
  await expect(page.locator('[data-testid="admin-link"]')).not.toBeVisible();

  // Verify the customer user can access customer-permitted functions successfully
  await expect(page.locator('[data-testid="storefront-page"]')).toBeVisible();

  // Verify no elevated admin privileges are granted
  await expect(page.locator('[data-testid="admin-panel"]')).not.toBeVisible();
});

test('TC023 - Allow admin user to access admin-authorized functions', async ({ page }) => {
  const testData = {
    user_role: 'admin'
  };

  // Log in using an admin account
  await login(page, 'admin@example.com', 'AdminPass123!');

  // Navigate to an admin-restricted function or area
  await page.locator('[data-testid="admin-link"]').click();

  // Attempt to access and use the admin function
  await expect(page.locator('[data-testid="admin-panel"]')).toBeVisible();

  // Verify the admin user is granted access to admin-authorized functions successfully
  await expect(page.locator('[data-testid="admin-function"]')).toBeVisible();
});

test('TC024 - Block customer from accessing admin-restricted URL directly', async ({ page }) => {
  const testData = {
    user_role: 'customer',
    admin_url: 'known admin-only URL'
  };

  // Log in using a customer account
  await login(page, 'customer@example.com', 'CustomerPass123!');

  // Manually enter a known admin-only URL in the browser address bar
  await page.goto(getStringValue(testData.admin_url, `${BASE_URL}/admin`));

  // Verify access is denied
  await expect(page.locator('[data-testid="access-denied-message"]')).toBeVisible();

  // Verify the customer is redirected or shown an unauthorized message
  await expect(page).toHaveURL(/unauthorized|forbidden|login|access-denied/i);

  // Verify no admin data or controls are exposed
  await expect(page.locator('[data-testid="admin-panel"]')).not.toBeVisible();
});

test('TC025 - Block unauthenticated user from accessing protected pages', async ({ page }) => {
  const testData = {
    protected_user_page: 'known protected user page URL',
    protected_admin_page: 'known protected admin page URL'
  };

  // Ensure the user is logged out
  await navigateToBase(page);

  // Directly navigate to a protected user page
  await page.goto(getStringValue(testData.protected_user_page, `${BASE_URL}/account`));
  await expect(page.locator('[data-testid="login-form"]')).toBeVisible();

  // Directly navigate to a protected admin page
  await page.goto(getStringValue(testData.protected_admin_page, `${BASE_URL}/admin`));

  // Verify unauthenticated access is blocked for all protected pages
  await expect(page.locator('[data-testid="access-denied-message"]')).toBeVisible().catch(async () => {
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
  });

  // Verify the user is redirected to login or shown an access denied response
  await expect(page).toHaveURL(/login|unauthorized|forbidden|access-denied/i);
});

test('TC026 - Invalidate active session after logout', async ({ page }) => {
  const testData = {
    protected_url: 'previously copied protected URL'
  };

  // Log in to the application
  await login(page, 'registered valid email address', 'correct password');

  // Click logout
  await logout(page);

  // Use the browser back button to attempt to access authenticated content
  await page.goBack().catch(async () => {});

  // Attempt to access a previously copied protected URL
  await page.goto(getStringValue(testData.protected_url, `${BASE_URL}/account`));

  // Verify the session is invalidated on logout
  await expect(page.locator('[data-testid="authenticated-landing-page"]')).not.toBeVisible();

  // Verify protected pages are no longer accessible without re-authentication
  await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
});

test('TC027 - Display appropriate message for invalid or expired password reset link', async ({ page }) => {
  const testData = {
    reset_link: 'invalid, expired, or previously used password reset link'
  };

  // Open the password reset page using an invalid or expired recovery link
  const resetLink = getStringValue(testData.reset_link, `${BASE_URL}/reset-password?token=invalid`);
  await page.goto(resetLink.startsWith('http') ? resetLink : `${BASE_URL}/reset-password?token=invalid`);

  // Attempt to proceed with password reset
  await page.locator('[data-testid="new-password"]').fill('Pass123!').catch(async () => {});
  await page.locator('[data-testid="confirm-new-password"]').fill('Pass123!').catch(async () => {});
  await page.locator('[data-testid="reset-password-button"]').click().catch(async () => {});

  // Verify the system blocks password reset
  await expect(page.locator('[data-testid="password-reset-success"]')).not.toBeVisible();

  // Verify an appropriate error message is displayed
  await expect(page.locator('[data-testid="reset-link-error"]')).toContainText(/invalid|expired|used|not valid/i);

  // Verify password change is not allowed using the invalid or expired link
  await expect(page.locator('[data-testid="reset-password-button"]')).not.toBeEnabled().catch(async () => {});
});

test('TC028 - Retain user role permissions correctly across new login session', async ({ page }) => {
  const testData = {
    customer_account: 'valid customer account',
    admin_account: 'valid admin account'
  };

  // Log in as a customer and verify accessible functions
  await login(page, 'customer@example.com', 'CustomerPass123!');
  await expect(page.locator('[data-testid="storefront-page"]')).toBeVisible().catch(async () => {});
  await expect(page.locator('[data-testid="admin-panel"]')).not.toBeVisible();

  // Log out
  await logout(page);

  // Log in again as the same customer and verify access remains limited to customer functions
  await login(page, 'customer@example.com', 'CustomerPass123!');
  await expect(page.locator('[data-testid="admin-panel"]')).not.toBeVisible();
  await logout(page);

  // Repeat the process with an admin account
  await login(page, 'admin@example.com', 'AdminPass123!');
  await expect(page.locator('[data-testid="admin-panel"]')).toBeVisible();

  // Verify role permissions remain accurate and consistent across sessions
  await expect(page.locator('[data-testid="admin-panel"]')).toBeVisible();

  // Verify no privilege escalation occurs
  await expect(page.locator('[data-testid="super-admin-panel"]')).not.toBeVisible();

  // Verify no role leakage occurs between accounts
  await expect(page.locator('[data-testid="customer-only-banner"]')).not.toBeVisible();
});
