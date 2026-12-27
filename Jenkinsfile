pipeline {
    agent any

    triggers { githubPush() }

    options {
        disableConcurrentBuilds()
        timeout(time: 15, unit: 'MINUTES')
    }

    environment {
        IMAGE_TAG = "${env.BUILD_NUMBER}"
        TEST_NAME = "portal-test-${env.BUILD_NUMBER}"
        REPORT    = '--test-reporter=spec --test-reporter-destination=stdout --test-reporter=junit --test-reporter-destination=/tmp/results.xml'
    }

    stages {
        stage('Docker check') {
            steps {
                sh 'docker version'
                sh 'docker compose version'
            }
        }

        stage('Build') {
            steps {
                sh 'docker build -t portal:$IMAGE_TAG .'
            }
        }

        stage('Test with Docker') {
            steps {
                sh 'mkdir -p reports && rm -f reports/*.xml'
                sh '''
                    status=0
                    docker run --name $TEST_NAME-run portal:$IMAGE_TAG node --test $REPORT || status=$?
                    docker cp $TEST_NAME-run:/tmp/results.xml reports/docker.xml || true
                    exit $status
                '''
            }
        }

        stage('Test with Compose') {
            steps {
                sh '''
                    status=0
                    docker compose run --no-deps --name $TEST_NAME-compose test node --test $REPORT || status=$?
                    docker cp $TEST_NAME-compose:/tmp/results.xml reports/compose.xml || true
                    exit $status
                '''
            }
        }

        stage('Deploy') {
            steps {
                sh 'docker compose up -d --no-build portal'
            }
        }

        stage('Health check') {
            steps {
                sh '''
                    id=$(docker compose ps -q portal)
                    for i in $(seq 1 30); do
                        if [ "$(docker inspect -f '{{.State.Health.Status}}' $id)" = "healthy" ]; then
                            docker compose exec -T portal node -e "fetch('http://localhost:3000/').then(r => { console.log('HTTP', r.status); process.exit(r.ok ? 0 : 1) })"
                            exit $?
                        fi
                        sleep 2
                    done
                    docker compose logs portal
                    exit 1
                '''
            }
        }

        stage('Push image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub',
                        usernameVariable: 'DH_USER', passwordVariable: 'DH_TOKEN')]) {
                    sh '''
                        echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin
                        docker tag portal:$IMAGE_TAG "$DH_USER/assignment-portal:$GIT_COMMIT"
                        docker push "$DH_USER/assignment-portal:$GIT_COMMIT"
                        docker logout
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker rm -f $TEST_NAME-run $TEST_NAME-compose || true'
            junit testResults: 'reports/*.xml', allowEmptyResults: true
        }
    }
}
