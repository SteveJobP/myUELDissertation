# User Guide 1: Running the Predictive Student Early-Warning WebApp Locally

## Purpose

This guide explains how to run the Predictive Student Early-Warning System WebApp on a personal laptop before deploying it online. The WebApp is a Python Flask application that allows a user to enter student attributes, generate a dropout-risk prediction, view SHAP-style explanations, and review support recommendations.

## What you need

- A Windows, macOS, or Linux laptop.
- Python 3.10 or newer installed.
- The WebApp zip file: `Predictive_Student_EWS_WebApp_Final.zip`.
- Internet access for the first setup, so Python can install Flask and NumPy.

## Folder contents

After unzipping the WebApp package, the project folder should contain:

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

## Step-by-step local setup

### Step 1: Install Python

Install Python from `https://www.python.org/downloads/` if it is not already installed.

On Windows, tick **Add Python to PATH** during installation. After installation, open Command Prompt or PowerShell and check:

```bash
python --version
```

On macOS or Linux, check:

```bash
python3 --version
```

### Step 2: Unzip the WebApp package

Right-click `Predictive_Student_EWS_WebApp_Final.zip` and extract it.

Move the extracted folder somewhere easy to find, for example:

```text
Documents/Predictive_Student_EWS_WebApp
```

### Step 3: Open a terminal in the project folder

On Windows:

```bash
cd Documents\Predictive_Student_EWS_WebApp
```

On macOS or Linux:

```bash
cd ~/Documents/Predictive_Student_EWS_WebApp
```

### Step 4: Create a virtual environment

On Windows:

```bash
python -m venv venv
venv\Scripts\activate
```

On macOS or Linux:

```bash
python3 -m venv venv
source venv/bin/activate
```

When the environment is active, the terminal will usually show `(venv)` before the command prompt.

### Step 5: Install required packages

Run:

```bash
pip install -r requirements.txt
```

This installs Flask and NumPy, which are the only runtime requirements for the prototype.

### Step 6: Start the WebApp

Run:

```bash
python app.py
```

If your computer uses `python3`, run:

```bash
python3 app.py
```

You should see a message similar to:

```text
Open your browser at: http://127.0.0.1:5000
```

### Step 7: Open the WebApp in a browser

Open:

```text
http://127.0.0.1:5000
```

You should now see the dashboard for the Student Early-Warning System.

## How to use the local WebApp

### Dashboard

Use the dashboard to view the purpose of the app, model-performance summary, and key predictors.

### Predict page

Open the **Predict** tab and enter student information, such as semester performance, tuition-fee status, scholarship status, and age at enrolment.

### Results page

After submitting the form, the WebApp displays:

- Predicted dropout-risk level.
- Dropout, enrolled, and graduate probabilities.
- SHAP-style feature contributions.
- Evidence-based recommendations.

### About & Ethics page

Use this page to explain to your supervisor that the WebApp is a decision-support prototype, not an automated decision-making system.

## Troubleshooting

### Problem: `python` is not recognised

Use:

```bash
python3 --version
python3 app.py
```

If that does not work, reinstall Python and ensure Python is added to PATH.

### Problem: `pip` is not recognised

Try:

```bash
python -m pip install -r requirements.txt
```

or:

```bash
python3 -m pip install -r requirements.txt
```

### Problem: Port 5000 is already in use

Edit the last line in `app.py`:

```python
app.run(debug=False, host="127.0.0.1", port=5000)
```

Change it to:

```python
app.run(debug=False, host="127.0.0.1", port=5050)
```

Then open:

```text
http://127.0.0.1:5050
```

### Problem: The page opens but styling is missing

Check that these folders exist:

```text
static/css/style.css
static/js/app.js
templates/index.html
```

Do not move `app.py` outside the project folder.

## How to stop the WebApp

Return to the terminal and press:

```text
Ctrl + C
```

This stops the local Flask server.

## Local demonstration checklist

Before showing the WebApp to your supervisor locally:

- Confirm the dashboard opens.
- Submit one prediction form.
- Show the results and explanation page.
- Open the About & Ethics page.
- Explain that the WebApp is the final Python prototype for presenting the dissertation model, not a live institutional deployment system.
