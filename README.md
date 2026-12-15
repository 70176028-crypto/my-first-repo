# Smart Study Planner

## 1. Project Introduction

Smart Study Planner is a very simple website that helps a student plan their studies.
You can add subjects, add study tasks with deadlines, and see how many tasks are finished.

This is a Cloud Computing project. The website is stored on **GitHub**, built and tested by **Jenkins**,
packed into a **Docker** container, and run on an **AWS EC2** server.

## 2. Features

- **Dashboard**: shows total tasks, completed tasks and pending tasks.
- **Subjects**: add and delete subject names.
- **Study Tasks**: add a task (name, subject, deadline), mark it completed, or delete it.
- Your data is saved in the browser using LocalStorage, so it stays after you refresh the page.

## 3. Technologies

| Technology | Why we use it |
|---|---|
| HTML | The structure of the pages |
| CSS | The white and light blue design |
| JavaScript (basic) | Add, delete and show subjects and tasks |
| LocalStorage | Saves data in the browser (no database needed) |
| Nginx | Web server that shows the website |
| Docker | Packs the website so it runs the same everywhere |
| Jenkins | Automatically builds, tests and deploys |
| AWS EC2 | The cloud server where the website runs |

## 4. Folder Structure

```
SmartStudyPlanner/
├── index.html      (the website page)
├── style.css       (the design)
├── script.js       (the JavaScript code)
├── Dockerfile      (instructions to build the Docker image)
├── nginx.conf      (Nginx web server settings)
├── Jenkinsfile     (Jenkins pipeline steps)
├── README.md       (this file)
└── .gitignore      (files Git should not upload)
```

## 5. How to Run Locally (without Docker)

1. Download or copy the project folder to your computer.
2. Double-click `index.html`.
3. The website opens in your browser. That's it.

## 6. Upload the Project to GitHub

First create an empty repository on GitHub (**+** > **New repository**, name it `SmartStudyPlanner`, choose **Public**, do **not** add a README because this project already has one).

Then open a terminal inside the project folder and run these commands one by one:

```bash
git init
```
Starts Git in this folder.

```bash
git add .
```
Selects all files to be saved.

```bash
git commit -m "First commit: Smart Study Planner"
```
Saves a snapshot of your files with a message.

```bash
git branch -M main
```
Names the main branch `main`.

```bash
git remote add origin https://github.com/YOUR-USERNAME/SmartStudyPlanner.git
```
Connects your folder to your GitHub repository. Replace `YOUR-USERNAME` with your GitHub username.

```bash
git push -u origin main
```
Uploads your files to GitHub. When it asks for a password, use a GitHub **Personal Access Token**
(GitHub > Settings > Developer settings > Personal access tokens), not your normal password.

## 7. Docker Commands (to test on any computer with Docker)

```bash
docker build -t smart-study-planner .
```
Builds the Docker image. `-t` gives it a name. The dot `.` means "use the files in this folder".

```bash
docker run -d --name smart-study-planner -p 80:80 smart-study-planner
```
Starts a container. `-d` runs it in the background. `-p 80:80` connects port 80 of your computer to port 80 of the container.

```bash
docker ps
```
Shows running containers. You should see `smart-study-planner`.

Open `http://localhost` in your browser to see the website.

```bash
docker stop smart-study-planner
docker rm smart-study-planner
```
Stops the container and removes it.

## 8. Jenkins Pipeline Setup

### 8.1 Prepare the Jenkins server

Run these on the server where Jenkins is installed:

```bash
sudo apt update
sudo apt install docker.io -y
```
Installs Docker (Jenkins needs it to build the image).

```bash
sudo usermod -aG docker jenkins
```
Gives the `jenkins` user permission to use Docker.

```bash
sudo systemctl restart jenkins
```
Restarts Jenkins so the new permission works.

### 8.2 Install plugins

In Jenkins: **Manage Jenkins > Plugins > Available plugins**. Install:
- **Git**
- **Pipeline**
- **SSH Agent**

### 8.3 Save the SSH key safely in Jenkins (no password in code)

1. **Manage Jenkins > Credentials > System > Global credentials > Add Credentials**
2. Kind: **SSH Username with private key**
3. ID: `ec2-ssh-key` (must be exactly this name)
4. Username: `ubuntu`
5. Private Key: choose **Enter directly**, then paste the full contents of your EC2 `.pem` key file.
6. Click **Create**.

### 8.4 Edit the Jenkinsfile

Open `Jenkinsfile` and change this line to the IP address of your deployment EC2 server:

```
EC2_HOST = 'YOUR_EC2_IP_ADDRESS'
```

If Jenkins and the deployment server are in the same AWS network (VPC), use the **private IP**.
Then commit and push the change to GitHub.

### 8.5 Create the pipeline job

1. Jenkins home page > **New Item**.
2. Name: `smart-study-planner`. Choose **Pipeline** (not "Freestyle project"). Click **OK**.
3. Scroll to **Pipeline**. Set **Definition** to **Pipeline script from SCM**.
4. **SCM**: Git. **Repository URL**: your GitHub repo link (`https://github.com/YOUR-USERNAME/SmartStudyPlanner.git`).
5. **Branch Specifier**: `*/main`.
6. **Script Path**: `Jenkinsfile`.
7. Click **Save**, then **Build Now**.

### 8.6 What the pipeline does

1. **Checkout**: downloads the code from GitHub.
2. **Build Docker Image**: builds the image from the Dockerfile.
3. **Test**: starts a temporary container and checks that the website answers.
4. **Deploy to AWS EC2**: sends the image to the EC2 server over SSH and starts it on port 80.

## 9. AWS EC2 Deployment Server

The website runs on an EC2 server (for example your `Docker` instance).

**Step 1: Allow the right ports.** In EC2 > the instance > **Security** > Security Group > **Edit inbound rules**, add:

| Type | Port | Source |
|---|---|---|
| SSH | 22 | The Jenkins server (its security group or private IP) |
| HTTP | 80 | Anywhere (`0.0.0.0/0`) so people can see the website |

**Step 2: Install Docker on the EC2 server.** Connect to it and run:

```bash
sudo apt update
sudo apt install docker.io -y
sudo systemctl enable --now docker
```

**Step 3: Run the Jenkins pipeline.** After a successful build, open this in your browser:

```
http://<EC2-public-IP>
```

## 10. Common Problems

| Problem | Fix |
|---|---|
| `permission denied ... docker.sock` in Jenkins | Run the `usermod -aG docker jenkins` command and restart Jenkins (section 8.1). |
| `docker: command not found` in Jenkins | Install Docker on the Jenkins server (section 8.1). |
| `Host key verification failed` or SSH timeout | Check port 22 is open from Jenkins to EC2 and `EC2_HOST` is correct. |
| Website does not open | Check port 80 is open in the EC2 Security Group and use `http://`, not `https://`. |
| Jenkins says `No such file: Jenkinsfile` | The job must be type **Pipeline** with Script Path `Jenkinsfile`, and the file must be pushed to GitHub. |
