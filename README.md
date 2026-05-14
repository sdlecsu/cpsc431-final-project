Your final project will make use of everything this course has to offer in terms of information and resources. The complexity (and difficulty) of the project is ultimately up to you. This project focuses on outcomes and the design, accessibility and usability aspects of your application are largely subjective; this is where coming to my lectures, paying attention and getting to know me as a target audience for your app will help you develop your project the most. 
Project Summary

Create a web application based on a set of user stories that you develop. The exact nature of your app is up to you as long as you follow the basic requirements provided (capabilities and constraints). In addition to the application you will submit an Application Overview document which contains your user stories, an overview of your development process and an AI Disclosure statement which explains your usage of AI and answers a few specific questions regarding ethical AI usage in app development. Your app also requires a very basic form of user authentication using tokens.
What to Submit

A single .ZIP file containing your Application Overview document (Word Doc or PDF) and a folder with your Node.js project inside (name it whatever you like). 

When I open the ZIP file I should see a document (Word or PDF) and a folder. 
Application Requirements

Your application can be anything you want as long as it follows the following constraints and implements the required capabilities. 
Constraints

    Application shall be created based on a set of 4-8 user stories which you need to create and submit as part of your Application Overview. Come up with 4-8 user-based scenarios that express how a user expects the app to function, what they expect to see, what actions they can perform and what output they should expect given a specific type of input. 

    Application shall use a Client/Server/Database design pattern. The user interface shall consist of HTML output that a browser can run and use CSS for visual styles and JavaScript for interactivity and data processing. The server shall use node.js to execute any server-side tasks and/or communicate with the database. The database capabilities should assume a MongoDB server will be running.

    Application will use Node.js and Node Package Manager (NPM) for installation. Do not include any "node_modules" folders (.env files are okay). The instructor should be able to run your app after using the "npm install" command on the extracted folder. 

    Database Setup should be automated by the server-side code. The grading computer will have MongoDB setup with a database for each student. The database name will use this pattern: cpsc431_lastnamefirstname. For example my name is Steven Cooper so my database will be named cpsc431_coopersteven. No spaces or special characters are used (e.g. if your name is Joseph Gordon-Levitt your database will be named cpsc431_gordonlevittjoseph.) 

    No passwords should be directly stored in the database. Only password hash values created by using the bcrypt library may be stored in the database. 

    The User Interface should be context-dependent and only show the user controls relevant to their current capabilities (e.g. no "Login" button if you're already logged in, no "Log out" button if you haven't logged in yet). The User Interface should have a visually distinct way of communicating errors, notifications and/or warnings to the user. 

    Application will follow basic user experience design best practices and WCAG 2.2 Accessibility goals (Checklist: proper headers, use of semantic tags, image alternatives and sufficient contrast) and maintain all functionality and accessibility features on both mobile (max width 375px) and desktop (1920x1080px) sized browser windows. All interactive elements (forms, buttons, links) must be usable without relying on visual guesswork (e.g., clearly labeled inputs, understandable controls).

    Server-side code should return appropriate HTTP Response Codes for successful transactions (200-299), bad user input (400-499) and server errors (500+). Validation of user input must be executed on the server and influence the appropriate response code. 

Capabilities

    Application shall execute full CRUD operations on a MongoDB Database. You must be able to Create, Read, Update and Delete at least 1 MongoDB document using your application. 

    CRUD functionality should be protected by token-based authentication. No CRUD operations should be executable unless the user has presented a token which has been validated by using a username and password combination. 

    User should be able to sign up (register) a username/password combination as well as login and logout. Logging in shall generate a valid token, logging out shall delete that token locally so as to force a "logged out" state. Tokens should be stored on the client machine and sent with every request. Only rudimentary authentication is required: You do not need role-based authentication, complex libraries, email verification, MFA, password reset or even token invalidation—keep it simple. You should be able to explain at a high level how your authentication system works, including how tokens are created, stored, and validated.

    Application should display a collection of data entities that is sortable and allow the user to sort those items by using the interface. Sorting should be done by at least one property and can be alphabetical, numerical, chronological or more advanced (e.g. primary sort by true/false, secondary sort by another property). 

    Application should implement at least 1 additional feature; choose one of the following: Filtering (pairs nicely with sorting), Data Validation (necessary for proper HTTP responses and preventing unwanted errors) or Derived Data (sums, averages and similar aggregate functions, currency conversion, language translation, etc.). Implementing more than 1 of these features is encouraged but not required. 

Documentation Requirements

Your Application Overview document (MS Word or PDF) should contain 4 specific sections. Make sure your document is accessible and makes proper use of headings. 

    Cover Page: Project Title, Student Name, Class Name, Date (1 page). 
    User Stories: 4-8 User stories, format is up to you (1 page is sufficient). 
    App Layout: List or  the major files and functions of the client- and server-side code to help future developers working on this app. (1-2 pages is sufficient, charts/drawings are acceptable). 
    User Guide: Explain the major capabilities of the application, how to use it and what type of output/warnings/messages/etc. the user can expect (1 page is sufficient). 
    AI Disclosure Statement: Explain how AI was used to contribute to your specific app (2-3 sentences is fine). 
        Provide an example of one aspect of the app you did NOT use AI for and why AI would have been a poor choice for it (2-3 sentences is fine). 
        Provide an example of a problem you solved or would solve with AI and explain how you would solve it without AI (2-3 sentences is fine). 
    Instructor Notes: On the final page you may put any specific notes for the instructor on how to install/run the app or notes related to grading, etc. 

Code Quality Requirements

Your application needs to be maintainable and modifiable and compatible with other developers. Software maintenance represents the actual major cost of most applications—initial development is rapid and cheap by comparison. Your application should adhere to the following general principles: 

    Follow simplified SOLID Links to an external site. design principles: 
        Organize code into logical modules/files
        Avoid large multi-purpose functions
        Keep server routes, logic, and database access reasonably separated
        Use consistent naming conventions
    Separate code into discrete modules and organize it into folders for easier collaboration and refactoring. 
    Be consistent with coding conventions, naming conventions and control schemes (e.g. don't randomly vacillate between document.getElementById("id") and document.querySelector("#id")). 
    Implement Separation of Concerns Links to an external site. by organizing code into layers, such as presentation, logic and data transfer. 

Grading

The rubric for this project will be as follows: 

Constraints: 32 Points
Capabilities: 20 Points
Documentation: 24 Points
Format and Following Instructions: 10 Points
Code Quality and Maintainability: 14 Points

Total: 100 Points

Note: Your project may not have to be fully completed or fully functional in order to receive a strong grade. Prioritize understanding the material and the process; I will examine code and intention where appropriate and award points where effort has been exercised even if the requirement is not fully implemented. 