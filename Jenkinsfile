pipeline {
    agent any

    environment {
        // ---- Change these three values ----
        AWS_REGION     = 'ap-southeast-2'
        AWS_ACCOUNT_ID = '216096906791'
        ECR_REPO       = 'todo-app'
        // -----------------------------------
        ECR_REGISTRY   = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        IMAGE          = "${ECR_REGISTRY}/${ECR_REPO}"
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    triggers {
        githubPush()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.IMAGE_TAG = "${env.BUILD_NUMBER}-${sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()}"
                }
            }
        }

        stage('Test') {
            steps {
                // Runs inside a Node container, so Jenkins does not need Node installed
                sh 'docker build -f Dockerfile.test -t todo-app-test:$BUILD_NUMBER .'
                sh 'docker run --rm todo-app-test:$BUILD_NUMBER'
            }
        }

        stage('Build image') {
            steps {
                sh 'docker build -t $IMAGE:$IMAGE_TAG -t $IMAGE:latest .'
            }
        }

        stage('Push to ECR') {
            steps {
                // Uses the EC2 instance IAM role (see README for access keys instead)
                sh 'aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REGISTRY'
                sh 'docker push $IMAGE:$IMAGE_TAG'
                sh 'docker push $IMAGE:latest'
            }
        }
    }

    post {
        success {
            echo "Pushed ${env.IMAGE}:${env.IMAGE_TAG}"
        }
        always {
            sh 'docker rmi todo-app-test:$BUILD_NUMBER $IMAGE:$IMAGE_TAG $IMAGE:latest || true'
            sh 'docker logout $ECR_REGISTRY || true'
        }
    }
}
