# Product Requirements Document (PRD)

Privacy-First Password Security Checker

Version: 1.0

Status: Draft

Platform: Responsive Web Application (Desktop & Mobile)

Target Audience: General Users

Development Environment: Visual Studio Code

Repository Hosting: GitHub

Technology Stack: React, JavaScript, Vite, CSS

# 1. Product Overview

## 1.1 Product Description

Privacy-First Password Security Checker is a browser-based web application that allows users to evaluate password strength, generate secure passwords, and check whether their passwords have appeared in known data breaches.

The application's primary principle is Privacy by Design.

All password processing must happen locally within the user's browser. The application must never transmit the original password to an external server or API.

For password breach detection, the application integrates with the Have I Been Pwned (HIBP) Pwned Passwords API using the k-anonymity model.

Instead of transmitting the complete SHA-1 hash, the application sends only the first five hexadecimal characters. The remaining hash suffix is compared locally in the browser.

## 1.2 Product Vision

Provide an accessible and privacy-focused password security tool that helps everyday users understand, evaluate, and improve their password security without exposing their actual passwords.

## 1.3 Core Principles

Privacy-first: Passwords never leave the browser.

Security-first: Use browser-native cryptographic capabilities.

Transparency: Clearly explain how password checking works.

Accessibility: Support desktop and mobile devices.

Simplicity: Make password security understandable to general users.

Minimal transmission: Only send the minimum information necessary for breach detection.

# 2. Problem Statement

Many users reuse weak passwords or use passwords that have already appeared in publicly known data breaches.

Users may hesitate to use password-checking services because they are concerned about submitting sensitive passwords to external servers.

This project aims to solve these problems by providing a tool that:

Evaluates password strength.

Generates cryptographically secure passwords.

Identifies passwords found in known data breaches.

Processes passwords locally without transmitting plaintext passwords.

Uses k-anonymity to reduce the information disclosed during external breach checks.

# 3. Target Users

Primary Audience: General Users

People who want to improve their online account security without requiring technical knowledge.

User Personas

Persona A: Everyday Internet User

Uses multiple online services.

May reuse passwords.

Wants to know whether an existing password is secure.

Needs simple and understandable feedback.

Persona B: Privacy-Conscious User

Is concerned about sharing sensitive information online.

Wants transparency about network requests.

Prefers local processing over server-side processing.

Persona C: Security-Aware User

Wants to generate strong passwords.

Wants to check passwords against known breach databases.

Values technical accuracy and security transparency.

# 4.Product Scope

## 4.1 MVP Features

The following features are required for the initial release:

Password strength checker.

Cryptographically secure password generator.

HIBP password breach detection.

Browser-only password processing.

Responsive desktop and mobile interface.

Network request verification.

README.md security documentation.

Vite project configuration.

GitHub repository management.

GitHub Pages deployment.

Manual .gitignore security configuration.

## 4.2 Optional Enhancements

The following features are optional and should only be implemented after the MVP is complete:

HIBP Add-Padding header.

AES-GCM encrypted password vault.

# 5.Functional Requirements

## 5.1 Password Strength Checker

Description

Users can enter a password and receive an immediate evaluation of its strength.

Requirements

Provide a password input field.

Provide show/hide password functionality.

Analyze password characteristics locally.

Display a visual password strength indicator.

Provide understandable recommendations for improvement.

Update results whenever the password changes.

Evaluation Criteria

The strength checker should consider:

Password length.

Uppercase letters (A-Z).

Lowercase letters (a-z).

Numeric characters (0-9).

Special characters.

Common or easily guessed patterns.

Repeated characters and sequential patterns.

Expected Output

Strength classification: Very Weak, Weak, Fair, Strong, Very Strong.

Password length.

Character composition.

Security recommendations.

Privacy Requirements

Password analysis must happen entirely within the browser.

No password data may be sent to an external server.

Strength checking must not trigger network requests.

## 5.2 Secure Password Generator

Description

Allow users to generate cryptographically secure random passwords.

### Requirements

Use crypto.getRandomValues() as the source of randomness.

Allow users to customize password length.

Support configurable character types:

Uppercase letters (A-Z).

Lowercase letters (a-z).

Numbers (0-9).

Special characters.

Allow users to copy generated passwords.

Allow users to regenerate passwords.

Display generated password strength.

Default Configuration

Default length: 16 characters.

Minimum length: 8 characters.

Maximum length: 64 characters.

Default character selection: All character types enabled.

### Security Requirements

Do not use Math.random() for security-sensitive random generation.

Ensure selected character categories are represented in generated passwords.

Avoid predictable or biased character selection.

Use an unbiased random selection algorithm, such as rejection sampling.

Do not automatically save generated passwords.

Do not send generated passwords to external services.

## 5.3 Password Breach Detection (HIBP Integration)

Description

Allow users to determine whether a password has appeared in known data breaches using the Have I Been Pwned Pwned Passwords API.

API Reference

https://api.pwnedpasswords.com/range/{first5}

Technical Workflow

User enters a password.

Browser calculates the SHA-1 hash using the Web Crypto API.

Browser converts the hash into hexadecimal format.

Browser extracts the first five hexadecimal characters.

Browser sends only those five characters to the HIBP API.

HIBP returns matching hash suffixes and their breach counts.

Browser compares the remaining hash characters locally.

The application displays the breach result.

Expected Results

If a matching hash is found:

Display that the password has appeared in known breaches.

Display the reported exposure count.

Recommend changing the password immediately.

If no matching hash is found:

Display that the password was not found in the HIBP dataset.

Explain that this does not guarantee the password has never been compromised.

If the API request fails:

Display an appropriate error message.

Allow the user to retry.

Do not incorrectly report the password as safe.

Privacy Requirements

Never transmit the original password.

Never transmit the complete SHA-1 hash.

Only transmit the first five hash characters.

Perform hash suffix comparison inside the browser.

Do not store password inputs or hash values in application logs.

Use HTTPS for API communication.

Important Security Note

SHA-1 is used exclusively for compatibility with the HIBP Pwned Passwords API. It must not be used as a password storage or authentication hashing algorithm.

## 5.4 Privacy & Network Transparency

Description

The application must demonstrate that passwords are processed locally and that only the minimum necessary information is transmitted during breach detection.

Requirements

Password strength analysis must generate zero network requests.

Password generation must generate zero network requests.

HIBP breach checking must send only the five-character SHA-1 prefix.

No plaintext password may appear in request URLs, headers, or bodies.

No complete SHA-1 hash may be transmitted.

Do not send passwords to analytics or third-party tracking services.

Network Verification

The developer must verify actual network traffic through browser Developer Tools.

Required verification scenarios:

Enter a password and check its strength.

Generate a password.

Perform a breach check.

Open the browser Network tab.

Inspect the HIBP request URL.

Confirm that the request contains only the first five SHA-1 hash characters.

Confirm that the remaining hash suffix is compared locally.

The verification results must be documented in README.md.

# 6. User Interface & User Experience

## 6.1 Application Layout

The application should provide three primary functional areas.

### Tab 1: Password Strength Checker

Password input.

Show/hide password control.

Strength indicator.

Password analysis results.

Security recommendations.

Breach-check action.

Breach exposure count.

### Tab 2: Password Generator

Password length selector.

Character type checkboxes.

Generate button.

Generated password display.

Copy button.

Regenerate button.

### Tab 3: Privacy & Security Information

Explanation of local password processing.

Explanation of SHA-1 hashing.

Explanation of k-anonymity.

Explanation of HIBP integration.

Privacy guarantees and limitations.

## 6.2 Design Requirements

Clean and modern interface.

Simple navigation.

Clear visual feedback.

Readable typography.

Accessible color contrast.

Responsive layouts.

Touch-friendly controls on mobile devices.

## 6.3 Responsive Requirements

Desktop

Use available screen space efficiently.

Display analysis results alongside the password input when appropriate.

Maintain consistent spacing and readable layouts.

Mobile

Use a vertically stacked layout.

Ensure all controls are touch-friendly.

Avoid horizontal scrolling.

Keep important security feedback visible.

Ensure password input fields fit smaller screens.

# 7. Technical Requirements

## 7.1 Technology Stack

Frontend

React: User interface and component management.

JavaScript: Application logic.

HTML5: Application structure.

CSS3: Styling and responsive layout.

Vite: Development server and build tooling.

Browser APIs

Web Crypto API: SHA-1 hashing and secure random generation.

Fetch API: HIBP API communication.

Development and Deployment

Visual Studio Code: Primary development environment.

Git: Version control.

GitHub: Remote repository hosting.

Node.js: JavaScript runtime.

npm: Package and dependency management.

GitHub Pages: Static website hosting.

gh-pages: Deployment automation.

No backend server or database is required for the MVP.

## 7.2 Project Initialization

The project must be initialized from an empty GitHub repository.

Required initialization command:

npm create vite@latest .

During project creation:

Select React as the framework.

Select JavaScript as the variant.

The developer must configure the project manually rather than relying on a preconfigured project template.

## 7.3 Vite Configuration

The Vite configuration must include:

base: './'

Example configuration:

javascript

import { defineConfig } from 'vite'

import react from '@vitejs/plugin-react'

export default defineConfig({

  plugins: [react()],

  base: './',

})

This relative base path is required to support asset loading when deploying the application to GitHub Pages under a repository-specific URL.

## 7.4 GitHub Pages Deployment

Install the deployment package:

npm install --save-dev gh-pages

Add the following deployment scripts to package.json:

json

{

  "scripts": {

    "predeploy": "npm run build",

    "deploy": "gh-pages -d dist"

  }

}

Deployment Requirements

Build the application using Vite.

Deploy the production build from the dist directory.

Use gh-pages to publish the application.

Verify that the deployed website loads correctly.

Verify that CSS, JavaScript, and other assets load correctly.

Verify that the HIBP API integration works after deployment.

## 7.5 Browser Compatibility

The application should support modern versions of:

Google Chrome.

Mozilla Firefox.

Microsoft Edge.

Safari.

Mobile Safari.

Chrome for Android.

The application must run in a secure context (HTTPS or localhost) to use the required cryptographic browser APIs.

# 8. Development Environment & Repository Management

## 8.1 Development Environment

The application will be developed using Visual Studio Code.

Requirements

Use VS Code as the primary code editor.

Use the integrated terminal for project setup and development commands.

Use the VS Code file explorer to manage project files.

Use the integrated terminal to run the Vite development server.

Test the application locally before deployment.

## 8.2 GitHub Repository Management

GitHub will be used for remote source code hosting and version control.

Requirements

Create a dedicated GitHub repository.

Clone the repository to the local development environment.

Initialize the Vite project inside the repository.

Track source code changes using Git.

Commit changes throughout development.

Push updates to GitHub.

Include README.md documentation.

Ensure sensitive files are excluded from commits.

Suggested Git Workflow

Create an empty GitHub repository.

Clone the repository to the local machine.

Open the project folder in VS Code.

Initialize the Vite React project.

Implement and test features locally.

Commit changes using Git.

Push changes to GitHub.

Deploy the application through GitHub Pages.

## 8.3 Manual .gitignore Configuration

Description

The developer must inspect and manually reinforce the .gitignore file generated by Vite.

The default Vite .gitignore configuration must not be assumed to provide all required environment-file protections.

Requirements

Inspect the generated .gitignore.

Add explicit rules to exclude environment files.

Prevent accidental commits of sensitive configuration.

Preserve existing Vite exclusions.

Required additional rules:

gitignore

.env

.env.*

!.env.example

The .env.example exception is allowed for non-sensitive example configuration only.

Acceptance Criteria

.env files are ignored by Git.

Environment-specific files are ignored.

.env.example can be committed when it contains no secrets.

Existing Vite exclusions remain intact.

Verify the rules using git status or git check-ignore.

# 9. Security Requirements

## 9.1 Password Privacy

Original passwords must never leave the browser.

Passwords must never be sent to external APIs.

Passwords must not be stored automatically.

Passwords must not appear in console logs.

Passwords must not be included in analytics events.

## 9.2 Hash Privacy

SHA-1 hashing must occur locally.

Only the first five hexadecimal characters may be transmitted to HIBP.

The complete SHA-1 hash must never be transmitted.

Hash suffix comparison must happen locally.

## 9.3 Secure Random Generation

Use crypto.getRandomValues().

Do not use Math.random() for password generation.

Use unbiased random selection.

Ensure generated passwords satisfy the user's selected character requirements.

## 9.4 API Security

Use HTTPS for HIBP requests.

Handle API errors appropriately.

Do not treat failed API requests as successful security checks.

Do not expose sensitive information through request parameters or logs.

## 9.5 Frontend Security

Avoid rendering user-provided password content as executable HTML.

Do not store passwords in localStorage or sessionStorage.

Avoid unnecessary third-party scripts and dependencies.

Do not commit secrets or environment files to GitHub.

# 10. User Flows

## 10.1 Password Strength Checking

User opens the application.

User selects Password Strength Checker.

User enters a password.

Application analyzes the password locally.

Application displays strength classification.

User receives recommendations.

## 10.2 Password Generation

User opens Password Generator.

User selects password length.

User selects desired character types.

User clicks Generate.

Application generates a cryptographically secure password.

User reviews the generated password.

User copies the password.

## 10.3 Password Breach Checking

User enters a password.

User initiates breach checking.

Application calculates the SHA-1 hash locally.

Application extracts the first five hexadecimal characters.

Application sends the prefix to HIBP.

Application receives matching hash suffixes.

Application compares the suffix locally.

Application displays the exposure count or no-match result.

# 11. Acceptance Criteria

## 11.1 Password Strength Checker

Users can enter and remove passwords.

Users can toggle password visibility.

Strength results update correctly.

Strength analysis works without network requests.

Recommendations are displayed clearly.

## 11.2 Password Generator

Passwords are generated using crypto.getRandomValues().

Users can customize password length.

Users can enable and disable character categories.

Generated passwords satisfy selected character requirements.

Copy functionality works.

No generated password is transmitted externally.

## 11.3 HIBP Integration

SHA-1 hashing occurs inside the browser.

Only the first five hexadecimal characters are transmitted.

The complete SHA-1 hash is never transmitted.

Hash suffix comparison happens locally.

Breach exposure counts are displayed correctly.

API failures are handled appropriately.

## 11.4 Privacy Verification

Password strength checking creates no network requests.

Password generation creates no network requests.

HIBP requests contain only the five-character hash prefix.

No plaintext password appears in Network request details.

Network verification evidence is documented in README.md.

## 11.5 Development Environment

Vite project is initialized from an empty repository.

React and JavaScript are selected.

Vite base path is configured as './'.

gh-pages is installed.

Deployment scripts are added to package.json.

GitHub Pages deployment works.

VS Code is used as the primary development environment.

GitHub repository is properly configured.

.gitignore contains environment-file exclusions.

## 11.6 Responsive Design

Application works on desktop browsers.

Application works on mobile browsers.

Layout adapts to different screen sizes.

Controls remain accessible on touch devices.

# 12. Testing Strategy

## 12.1 Functional Testing

Test passwords of different lengths.

Test passwords with different character combinations.

Test generated passwords against selected character requirements.

Test copy and regenerate functionality.

Test HIBP matching and non-matching passwords.

## 12.2 Security Testing

Inspect browser Network requests.

Verify that plaintext passwords are never transmitted.

Verify that full SHA-1 hashes are never transmitted.

Verify local hash suffix comparison.

Verify cryptographically secure password generation.

Verify that API failures do not produce false-safe results.

Verify .gitignore environment-file exclusions.

## 12.3 Deployment Testing

Verify the Vite production build.

Verify GitHub Pages deployment.

Verify relative asset paths.

Verify that the application works through its deployed HTTPS URL.

Verify HIBP requests from the deployed application.

## 12.4 Responsive Testing

Test desktop screen sizes.

Test tablet screen sizes.

Test mobile screen sizes.

Test supported mobile browsers.

# 13. README.md Requirements

The project README must include:

Project introduction.

Key features.

Technology stack.

Project initialization instructions.

Setup and execution instructions.

Build and deployment instructions.

GitHub Pages deployment information.

Explanation of HIBP k-anonymity integration.

Explanation of client-side password processing.

Explanation of SHA-1 prefix transmission.

Network tab verification procedure.

Actual HIBP request URL example using a non-sensitive test prefix.

Confirmation that the original password and complete hash are never transmitted.

Explanation of .gitignore environment-file protections.

Known limitations and security considerations.

Network Verification Documentation

Include screenshots or written evidence showing:

The HIBP request endpoint.

The five-character hash prefix.

The absence of plaintext passwords in the request.

Local hash suffix comparison.

Do not include real passwords or sensitive information in screenshots.

# 14. Success Metrics

The project will be considered successful when:

All MVP features work correctly.

Password processing is performed entirely within the browser.

HIBP breach detection returns accurate results.

Secure password generation works as expected.

No original password is transmitted externally.

Only the required five-character hash prefix is sent during breach checking.

Desktop and mobile experiences work reliably.

GitHub Pages deployment works correctly.

.gitignore properly excludes sensitive environment files.

Network verification is documented.

README documentation is complete.

# 15. Future Enhancements (Optional)

## 15.1 Add-Padding Header

Description

Implement the HIBP Add-Padding request header as an additional privacy enhancement.

Requirements

Add the Add-Padding: true request header.

Handle padded API responses correctly.

Ignore padding entries during suffix matching.

Verify that padding does not affect breach counts.

This enhancement should be treated as an additional privacy measure, not a replacement for k-anonymity.

## 15.2 AES-GCM Encrypted Password Vault

Description

Add an optional password vault within the same application.

Requirements

Allow users to save password entries.

Encrypt sensitive data using AES-GCM through the Web Crypto API.

Require a master password to unlock the vault.

Derive encryption keys using a suitable password-based key derivation function, such as PBKDF2.

Store only encrypted vault data, along with the required salt and IV.

Never transmit vault contents or encryption keys to external servers.

Provide lock and unlock functionality.

Provide an option to delete stored vault data.

The vault must be optional and must not interfere with the core password-checking functionality.

# 16. Out of Scope

The initial MVP will not include:

User registration or authentication.

Cloud synchronization.

Server-side password storage.

Account management.

Social login.

Password sharing.

Third-party analytics that collect sensitive user input.

A backend database.

# 17. Final Development Priorities

### Phase 1 — Environment Setup

Create an empty GitHub repository.

Clone the repository locally.

Open the project in VS Code.

Initialize React + JavaScript using Vite.

Configure Vite base path.

Install gh-pages.

Configure deployment scripts.

Manually reinforce .gitignore.

### Phase 2 — Core Application Development

Implement password strength checker.

Implement secure password generator.

Implement HIBP breach detection.

Implement responsive desktop and mobile layouts.

### Phase 3 — Privacy & Security Verification

Verify local password processing.

Verify SHA-1 prefix transmission.

Verify local hash suffix comparison.

Inspect browser Network traffic.

Verify no plaintext password transmission.

Document findings in README.md.

### Phase 4 — Testing & Documentation

Perform functional testing.

Perform security testing.

Perform responsive testing.

Verify .gitignore configuration.

Complete README.md documentation.

### Phase 5 — Deployment

Build production application.

Deploy to GitHub Pages.

Verify desktop and mobile functionality.

Verify deployed asset paths.

Verify HIBP API integration on the deployed website.

### Phase 6 — Optional Enhancements

Implement Add-Padding.

Implement AES-GCM encrypted password vault.

# 18. Final Product Definition

Privacy-First Password Security Checker is a client-side web application designed to help general users evaluate password strength, generate secure passwords, and identify compromised passwords through the Have I Been Pwned Pwned Passwords API.

The application will be developed using React (JavaScript) and Vite, with Visual Studio Code as the primary development environment and GitHub for version control and repository hosting.

The production application will be deployed through GitHub Pages using gh-pages.

The MVP must prioritize three essential capabilities:

Local password strength analysis.

Cryptographically secure password generation.

Privacy-preserving password breach detection through k-anonymity.

The development process must also demonstrate practical security practices through:

Manual Vite project configuration.

GitHub repository management.

GitHub Pages deployment configuration.

Manual .gitignore security reinforcement.

Browser Network traffic inspection.

Minimal data transmission verification.

README security documentation.

The most important acceptance condition is that the original password must never leave the user's browser.

End of Document