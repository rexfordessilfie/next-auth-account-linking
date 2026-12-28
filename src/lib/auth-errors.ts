/**
 * NextAuth sends sign-in failures back to the page as `/?error=<code or message>`.
 * See: https://next-auth.js.org/configuration/pages#error-page
 */
const messages: Record<string, string> = {
  // Thrown by the signIn callback in src/pages/api/auth/[...nextauth].ts
  "Account is already connected to another user!":
    "That account is already linked to a user, so it can’t be linked again.",
  AccessDenied: "Access was denied, so you weren’t signed in.",
  Configuration: "Sign-in isn’t set up correctly on the server.",
  OAuthSignin: "Couldn’t reach that provider. Try again.",
  OAuthCallback: "The provider didn’t complete the sign-in. Try again.",
  Callback: "Something went wrong while finishing the sign-in. Try again.",
};

// Unknown values come straight from the URL, so they are never shown as is
export const getAuthErrorMessage = (error: string) =>
  Object.prototype.hasOwnProperty.call(messages, error)
    ? messages[error]
    : "Something went wrong while signing in. Try again.";
