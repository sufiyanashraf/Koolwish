const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

/**
 * Scheduled Cloud Function: Deletes expired wishes daily.
 * Runs every day at 2:00 AM UTC.
 * Wishes older than 7 days (based on expiresAt field) are batch-deleted.
 */
exports.cleanupExpiredWishes = onSchedule("every day 02:00", async (event) => {
  const now = Timestamp.now();
  const wishesRef = db.collection("wishes");

  try {
    const snapshot = await wishesRef
      .where("expiresAt", "<", now)
      .limit(500) // Process in batches to avoid timeouts
      .get();

    if (snapshot.empty) {
      console.log("No expired wishes found.");
      return;
    }

    const batch = db.batch();
    let count = 0;

    snapshot.forEach((doc) => {
      batch.delete(doc.ref);
      count++;
    });

    await batch.commit();
    console.log(`Successfully deleted ${count} expired wishes.`);

    // If we hit the limit, there might be more to delete
    if (count === 500) {
      console.log("More expired wishes may exist. Will clean up on next run.");
    }
  } catch (error) {
    console.error("Error cleaning up expired wishes:", error);
    throw error;
  }
});
