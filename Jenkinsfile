// Jenkins pipeline for Smart Study Planner
// Stages: Checkout -> Build Docker image -> Test -> Deploy to AWS EC2

pipeline {
    agent any

    environment {
        // Name of the Docker image and container
        IMAGE_NAME     = 'smart-study-planner'
        CONTAINER_NAME = 'smart-study-planner'

        // CHANGE THESE TWO LINES to match your deployment server.
        // EC2_HOST = private IP (or public IP) of the EC2 server where the website will run.
        // These are not secrets. The SSH private key is NOT written here.
        EC2_USER = 'ubuntu'
        EC2_HOST = 'YOUR_EC2_IP_ADDRESS'
    }

    stages {

        stage('Checkout') {
            steps {
                // Download the code from the GitHub repository set in the Jenkins job
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                // Build the image from our Dockerfile
                sh 'docker build -t $IMAGE_NAME:latest .'
            }
        }

        stage('Test') {
            steps {
                // Start a temporary container on port 8081 and check that the website answers
                sh '''
                    docker rm -f test-planner || true
                    docker run -d --name test-planner -p 8081:80 $IMAGE_NAME:latest
                    sleep 5
                    curl -f http://localhost:8081
                '''
            }
            post {
                always {
                    // Always remove the temporary test container
                    sh 'docker rm -f test-planner || true'
                }
            }
        }

        stage('Deploy to AWS EC2') {
            steps {
                // 'ec2-ssh-key' is the ID of the SSH credential saved inside Jenkins.
                // The private key stays in Jenkins and is never written in this file.
                sshagent(credentials: ['ec2-ssh-key']) {
                    sh '''
                        # 1. Send the Docker image to the EC2 server
                        docker save $IMAGE_NAME:latest | gzip | ssh -o StrictHostKeyChecking=no $EC2_USER@$EC2_HOST "gunzip | sudo docker load"

                        # 2. Stop the old container (if any) and start the new one on port 80
                        ssh -o StrictHostKeyChecking=no $EC2_USER@$EC2_HOST "sudo docker rm -f $CONTAINER_NAME || true; sudo docker run -d --name $CONTAINER_NAME -p 80:80 --restart always $IMAGE_NAME:latest"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Deployment finished. Open http://<EC2-public-IP> in your browser.'
        }
        failure {
            echo 'Pipeline failed. Open Console Output to see which stage failed.'
        }
    }
}
