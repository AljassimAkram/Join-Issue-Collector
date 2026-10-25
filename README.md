# Join – AI Issue Collector

Join is a Kanban project management application extended with an AI-powered Issue Collector using n8n.

Stakeholders can submit feature requests and technical tasks by email or through the Stakeholder Request Form. Incoming requests are automatically processed and converted into tickets in the Join Kanban Board.

## Features

- Kanban Board with Triage backlog
- Manual tasks are created in Triage by default
- Email-based Issue Collector
- Stakeholder Request Form
- Gmail integration with n8n
- AI analysis with Google Gemini
- Automatic ticket title generation
- Automatic issue classification
- Automatic priority detection
- Deadline extraction
- AI-generated ticket notice
- Firebase Realtime Database integration
- Stakeholder landing page
- Daily request limit
- Automatic confirmation email after ticket creation
- Automatic email when the daily limit is reached
- Error handling with manual review
- Failed emails are moved to the "zu bearbeiten" label
- Successfully processed emails are moved to the "erledigt" label
- Email notification when a ticket status changes
- Responsive desktop and mobile design

## AI Issue Collector Flow

1. A stakeholder sends an email or submits the request form.
2. Gmail or the n8n webhook triggers the workflow.
3. Sender, subject and request body are extracted.
4. The daily request limit is checked.
5. Google Gemini analyzes the request.
6. The AI determines:
   - Title
   - Category
   - Priority
   - Deadline
7. A Join task is generated.
8. The task is stored in Firebase.
9. The new task appears in the Triage column of the Join Board.
10. The stakeholder receives a confirmation email.
11. When the ticket status changes, the creator receives an email notification.

If an error occurs during processing, the stakeholder receives an error email and the original email is marked for manual review.

## Demo

### Team Member

Open the application and select:

`Member log in`

You can then log in or use the guest login to explore the Join Board.

### Stakeholder

Select:

`Create request`

The Stakeholder page explains how the AI Issue Collector works and shows the current daily request limit.

Click:

`Create Request`

to submit a new request.

## Daily Request Limit

The Issue Collector limits automatic AI processing to a maximum of 10 requests per day.

When the limit is reached:

- No additional AI-generated ticket is created.
- The stakeholder is informed about the daily limit.
- The limit is displayed on the Stakeholder page.

## Ticket Categories

The AI classifies incoming requests as:

- Technical Task
- User Story

## Priority

Possible priority values:

- urgent
- medium
- low

## Technologies

- HTML5
- CSS3
- JavaScript
- Firebase Realtime Database
- n8n
- Gmail API
- Google Gemini API

## Project Structure

```text
Assets/
CSS/
HTML/
JS/
n8n/
index.html
script.js
README.md
```

## n8n Workflow

The exported n8n workflow is located in the `n8n/` folder.

To use the workflow:

1. Open n8n.
2. Create or open a workspace.
3. Import the JSON workflow from the `n8n/` folder.
4. Configure the required Gmail and Google Gemini credentials.
5. Check the Firebase URLs.
6. Activate the workflow.

Credentials are not included in the exported workflow.

## Security

API keys, email credentials, passwords and other sensitive data must not be committed to this repository.

n8n credentials are stored separately from exported workflow files.

Sensitive local files and environment variables should be excluded through `.gitignore`.

## Author

Akram Al Jassim