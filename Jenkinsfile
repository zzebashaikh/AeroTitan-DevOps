pipeline {
    agent any

    environment {
        PROJECT_NAME = 'aerotitan'
        DOCKER_REGISTRY = 'docker.io/aerotitan'
        K8S_NAMESPACE = 'aerotitan'
    }

    stages {
        stage('Git Checkout') {
            steps {
                echo 'Checking out source code from Git repository...'
                checkout scm
            }
        }

        stage('Build Frontend') {
            steps {
                echo 'Building React frontend application...'
                dir('frontend') {
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Backend') {
            steps {
                echo 'Installing Python backend dependencies...'
                dir('backend') {
                    sh 'pip install -r requirements.txt -r requirements-dev.txt'
                }
            }
        }

        stage('Run Tests') {
            steps {
                echo 'Running backend unit tests...'
                dir('backend') {
                    sh 'pytest test_app.py -v'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building Docker images for frontend and backend...'
                sh 'docker build -t ${DOCKER_REGISTRY}/frontend:${BUILD_NUMBER} ./frontend'
                sh 'docker build -t ${DOCKER_REGISTRY}/backend:${BUILD_NUMBER} ./backend'
                sh 'docker tag ${DOCKER_REGISTRY}/frontend:${BUILD_NUMBER} ${DOCKER_REGISTRY}/frontend:latest'
                sh 'docker tag ${DOCKER_REGISTRY}/backend:${BUILD_NUMBER} ${DOCKER_REGISTRY}/backend:latest'
            }
        }

        stage('Push Images') {
            steps {
                echo 'Pushing Docker images to registry (mock commands for academic demo)...'
                sh 'echo "docker push ${DOCKER_REGISTRY}/frontend:${BUILD_NUMBER}"'
                sh 'echo "docker push ${DOCKER_REGISTRY}/backend:${BUILD_NUMBER}"'
                sh 'echo "docker push ${DOCKER_REGISTRY}/frontend:latest"'
                sh 'echo "docker push ${DOCKER_REGISTRY}/backend:latest"'
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying AeroTitan to Kubernetes cluster...'
                sh 'kubectl apply -f kubernetes/namespace.yaml'
                sh 'kubectl apply -f kubernetes/configmap.yaml'
                sh 'kubectl apply -f kubernetes/secrets.yaml'
                sh 'kubectl apply -f kubernetes/mysql-deployment.yaml'
                sh 'kubectl apply -f kubernetes/mysql-service.yaml'
                sh 'kubectl apply -f kubernetes/backend-deployment.yaml'
                sh 'kubectl apply -f kubernetes/backend-service.yaml'
                sh 'kubectl apply -f kubernetes/frontend-deployment.yaml'
                sh 'kubectl apply -f kubernetes/frontend-service.yaml'
                sh 'kubectl apply -f kubernetes/backend-hpa.yaml'
                sh 'kubectl rollout status deployment/backend-deployment -n ${K8S_NAMESPACE}'
                sh 'kubectl rollout status deployment/frontend-deployment -n ${K8S_NAMESPACE}'
            }
        }
    }

    post {
        success {
            echo 'AeroTitan pipeline completed successfully!'
        }
        failure {
            echo 'AeroTitan pipeline failed. Check logs for details.'
        }
        always {
            cleanWs()
        }
    }
}
