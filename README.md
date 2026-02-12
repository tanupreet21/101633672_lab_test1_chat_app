# Real-time Chat Application
### LabTest1 - Comp3133
## Tanupreet Kaur

### Overview

This project is a real-time chat application built using Node.js, Express, Socket.io, and MongoDB (Mongoose).

The application allows users to:

1. Create an account (Signup)

2. Login securely
3. Join predefined chat rooms
4. Send and receive real-time messages
5. Send private messages
6. View message history (stored in MongoDB)
7. See typing indicators
8. Logout securely
9. All messages (group and private) are stored in MongoDB for persistence.

## Technologies Used
## Backend
Node.js

Express.js

Socket.io

MongoDB

Mongoose

dotenv

## Frontend
HTML5

CSS3

Bootstrap 5

jQuery

Fetch API

Socket.io client


## Features Implemented
1. User Authentication

    Signup with unique username

    Login validation

    Session stored in localStorage

2. Join & Leave Rooms

    Predefined rooms:
    devops,
    cloud computing,
    covid19,
    sports,
    nodeJS

    Users can only chat inside the room they joined.

3. Real-Time Group Chat

    Uses Socket.io rooms

    Messages broadcast only within selected room

    Stored in MongoDB (GroupMessage schema)

4. Private Messaging
    Send messages directly to another user

    Stored in MongoDB (PrivateMessage schema)

    Messages retrieved when loading private chat

5. Message Persistence

    All messages are saved in MongoDB:

    Group messages

    Private messages

    History loads when user joins a room or opens private chat.

6. Typing Indicator

    Displays:

    User is typing...

    When someone is actively typing in a room.

7. Logout Functionality

    Clears localStorage

    Redirects to login page