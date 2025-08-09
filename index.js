// This is an example of what your Cloud Function might look like.
// It is not a complete, runnable file.

const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
admin.initializeApp();

exports.sendCallNotification = functions.database.ref('/call/{callId}/offer')
    .onCreate(async (snapshot, context) => {
        const callerName = snapshot.val().name;
        const mobileNumber = context.params.callId;

        // Get the recipient's FCM token from the database
        const userSnapshot = await admin.database().ref(`/users/${mobileNumber}`).once('value');
        const userToken = userSnapshot.val().token;

        if (!userToken) {
            console.log('No FCM token found for user:', mobileNumber);
            return null;
        }

        // Create the notification message
        const message = {
            notification: {
                title: 'Incoming Call',
                body: `Call from ${callerName}`,
                icon: '/icon-192x192.png'
            },
            token: userToken
        };

        // Send the push notification
        try {
            await admin.messaging().send(message);
            console.log('Notification sent successfully!');
        } catch (error) {
            console.error('Error sending notification:', error);
        }

        return null;
    });