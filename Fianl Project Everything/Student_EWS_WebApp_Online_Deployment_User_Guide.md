# User Guide 2: Deploying the Predictive Student Early-Warning WebApp Online

## Purpose

This guide explains how to deploy the Predictive Student Early-Warning System WebApp online so a supervisor can access it through a public web link. The recommended method is **GitHub + Render**, because GitHub stores the project code and Render runs the Python Flask server.

GitHub Pages alone is not suitable for this WebApp because GitHub Pages hosts static files and does not directly run a Python Flask server-side application ([Stack Overflow discussion](https://stackoverflow.com/questions/23807039/what-is-required-to-get-a-flask-app-running-on-github-pages)). Render’s Flask guide uses a GitHub repository, a Python web service, `pip install -r requirements.txt` as the build command, and `gunicorn app:app` as the start command ([Render Flask deployment guide](https://render.com/docs/deploy-flask)).

## Recommended option: Deploy with GitHub and Render

### Overview

The deployment flow is:

```text
Laptop → GitHub repository → Render web service → Public supervisor link
```

## Part A: Prepare the WebApp for online deployment

### Step 1: Unzip the project

Extract:

```text
Predictive_Student_EWS_WebApp_Final.zip
```

You should have:

```text
Predictive_Student_EWS_WebApp/
├── app.py
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── app.js
```

### Step 2: Add Gunicorn to `requirements.txt`

Render should run Flask apps in production using Gunicorn; Render’s Flask guide gives `gunicorn app:app` as the start command ([Render Flask deployment guide](https://render.com/docs/deploy-flask)).

Open `requirements.txt` and change it to:

```text
flask>=2.3.0
numpy>=1.24.0
gunicorn>=21.2.0
```

### Step 3: Confirm the Flask app object is named correctly

Open `app.py` and confirm this line exists near the top:

```python
app = Flask(__name__)
```

This is important because the Render start command will be:

```bash
gunicorn app:app
```

The first `app` means the file `app.py`; the second `app` means the Flask object inside that file.

## Part B: Upload the WebApp to GitHub

### Step 1: Create a GitHub account

Go to:

```text
https://github.com
```

Create an account or sign in.

### Step 2: Create a new repository

Click:

```text
New repository
```

Suggested repository name:

```text
predictive-student-ews-webapp
```

Choose **Public** if you want the supervisor to see the code easily. Choose **Private** if you only want Render to access it and you will share only the deployed link.

### Step 3: Upload the project files

You can upload files through the GitHub website:

1. Open the new repository.
2. Click **Add file**.
3. Click **Upload files**.
4. Drag in the project contents:

```text
app.py
requirements.txt
README.md
templates/
static/
```

5. Click **Commit changes**.

### Alternative: Upload using Git commands

If Git is installed:

```bash
cd Predictive_Student_EWS_WebApp
git init
git add .
git commit -m "Initial deployment version of Student EWS WebApp"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/predictive-student-ews-webapp.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Part C: Deploy the GitHub repository on Render

### Step 1: Create a Render account

Go to:

```text
https://render.com
```

Sign in using GitHub if possible.

### Step 2: Create a new Web Service

In the Render dashboard:

```text
New → Web Service
```

Connect your GitHub repository.

Render’s Flask deployment documentation uses **New > Web Service** and connects the repository through the Render dashboard ([Render Flask deployment guide](https://render.com/docs/deploy-flask)).

### Step 3: Configure the service

Use these settings:

| Setting | Value |
|---|---|
| Name | `predictive-student-ews-webapp` |
| Language | Python 3 |
| Branch | `main` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn app:app` |

Render’s Flask guide lists `pip install -r requirements.txt` as the build command and `gunicorn app:app` as the start command ([Render Flask deployment guide](https://render.com/docs/deploy-flask)).

### Step 4: Deploy

Click:

```text
Create Web Service
```

Render will build and deploy the app. After the build finishes, Render provides a public `onrender.com` URL for the deployed service ([Render Flask deployment guide](https://render.com/docs/deploy-flask)).

### Step 5: Test the live link

Open the public Render URL.

Test:

- Dashboard page.
- Prediction form.
- Results/explanation output.
- About & Ethics page.

### Step 6: Share with your supervisor

Send your supervisor the live URL, for example:

```text
https://predictive-student-ews-webapp.onrender.com
```

Your exact URL will depend on the Render service name.

## Updating the online WebApp later

If you make changes:

1. Edit the project locally.
2. Push changes to GitHub.
3. Render automatically rebuilds and redeploys when changes are pushed to the connected branch ([Render Flask deployment guide](https://render.com/docs/deploy-flask)).

Using Git:

```bash
git add .
git commit -m "Update WebApp content"
git push
```

## Alternative option: Deploy on PythonAnywhere

PythonAnywhere is another Python-friendly hosting option. Its Flask guide explains that an existing Flask app can be uploaded or cloned, run inside a virtual environment, configured manually as a web app, connected through a WSGI file, and reloaded from the Web tab ([PythonAnywhere Flask guide](https://help.pythonanywhere.com/pages/Flask/)).

### Step 1: Create a PythonAnywhere account

Go to:

```text
https://www.pythonanywhere.com
```

Create an account and log in.

### Step 2: Upload or clone the WebApp

Upload the extracted `Predictive_Student_EWS_WebApp` folder, or clone it from GitHub using a Bash console.

Example:

```bash
git clone https://github.com/YOUR-USERNAME/predictive-student-ews-webapp.git
```

### Step 3: Create a virtual environment

Open a PythonAnywhere Bash console and run:

```bash
mkvirtualenv --python=/usr/bin/python3.13 student-ews-env
```

PythonAnywhere’s Flask guide uses `mkvirtualenv` and then links the virtual environment in the Web tab ([PythonAnywhere Flask guide](https://help.pythonanywhere.com/pages/Flask/)).

### Step 4: Install requirements

```bash
cd predictive-student-ews-webapp
pip install -r requirements.txt
```

### Step 5: Create a new web app

In PythonAnywhere:

```text
Web → Add a new web app → Manual configuration → choose Python version
```

The Python version should match the virtual environment.

### Step 6: Set the virtual environment

In the Web tab, find **Virtualenv** and enter:

```text
/home/YOUR-PYTHONANYWHERE-USERNAME/.virtualenvs/student-ews-env
```

### Step 7: Edit the WSGI file

In the Web tab, open the WSGI configuration file and replace its contents with:

```python
import sys

project_home = "/home/YOUR-PYTHONANYWHERE-USERNAME/predictive-student-ews-webapp"
if project_home not in sys.path:
    sys.path.insert(0, project_home)

from app import app as application
```

Replace `YOUR-PYTHONANYWHERE-USERNAME` with your actual PythonAnywhere username.

The key line is:

```python
from app import app as application
```

This tells PythonAnywhere to import the Flask app object from `app.py`.

### Step 8: Reload and test

Return to the Web tab and click:

```text
Reload
```

Open:

```text
https://YOUR-PYTHONANYWHERE-USERNAME.pythonanywhere.com
```

## Which online option should you choose?

| Option | Best for | Notes |
|---|---|---|
| GitHub + Render | Sharing a clean public demo link with your supervisor. | Recommended route because GitHub stores the code and Render runs the Flask server. |
| PythonAnywhere | A Python-focused hosting workflow with WSGI configuration. | Good alternative if Render setup is not available. |
| GitHub Pages only | Static websites only. | Not suitable for this Flask WebApp because it does not run Python server-side code. |

## Supervisor demonstration checklist

Before sending the public link:

- Open the deployed WebApp in a private/incognito browser window.
- Confirm the dashboard loads.
- Submit a prediction form.
- Confirm results and SHAP-style explanations appear.
- Open the About & Ethics page.
- Explain that the WebApp is a prototype decision-support tool and not an automated student-decision system.

## Suggested message to supervisor

```text
Dear Supervisor,

Please find below the public link to my Predictive Student Early-Warning System WebApp prototype:

[PASTE WEBAPP LINK HERE]

The application demonstrates the practical output of my dissertation by presenting a dropout-risk prediction, SHAP-style explanation, and support-oriented recommendations through a Python Flask web interface. It is intended as a decision-support prototype only and not as an automated decision-making system.

Kind regards,
Steve Job Pam
```
