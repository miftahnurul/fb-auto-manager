/**
 * Public portfolio edition adapter.
 *
 * Browser automation, credential collection, and session handling are
 * intentionally not included. A production integration should use an
 * official, approved Meta API flow instead of automating a personal account.
 */
const DISABLED_MESSAGE =
  'Automation adapter is disabled in the public portfolio edition. Use an official approved Meta API integration.';

async function postToFacebook() {
  return { success: false, disabled: true, error: DISABLED_MESSAGE };
}

async function processNextScheduledPost() {
  return { success: false, disabled: true, error: DISABLED_MESSAGE };
}

async function checkAndReplyMessages() {
  return { success: false, disabled: true, error: DISABLED_MESSAGE };
}

function hasValidSession() {
  return false;
}

module.exports = {
  postToFacebook,
  processNextScheduledPost,
  checkAndReplyMessages,
  hasValidSession,
  DISABLED_MESSAGE,
};
