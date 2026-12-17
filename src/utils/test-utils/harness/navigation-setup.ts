/**
 * Says what happened when the app navigates the browser away from the test page.
 */
window.addEventListener('beforeunload', () => {
  throw new Error(
    'The app navigated the browser away from the test page, which ends the run and leaves the rest of the file unrun. ' +
      'It is usually one of three: a user who is not signed in asking for a page that is not public, which sends the ' +
      'app to the signed out page; an `admin` query parameter, which `getMaintenanceInfo` answers by replacing the ' +
      'url; or a call that `auth-setup` no longer mocks.'
  );
});
