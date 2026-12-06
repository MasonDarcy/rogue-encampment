/**
 * What is out of circulation.
 *
 * The same idea as a parked charm: the code stays, the feature stops. Baseball is the
 * thing this app was built for and the reason the repository is called what it is, but
 * the season is over and the table is what the family opens it for now. Parking it
 * leaves every poller, view and drawing in place and simply stops reaching for them:
 * the schedule is not fetched, no game is polled, and the page does not offer any.
 *
 * To bring it back, set this to false. Nothing else has to be undone.
 */
export const BASEBALL_PARKED = true;
