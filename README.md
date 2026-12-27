# Assignment Submission Portal (CSC418 DevOps Lab Final)

Node.js portal. Submissions are saved in `DATA_DIR` (default `./data`), served on `PORT` (default 3000).
Open http://localhost:3000 after starting it. Stop one method before starting the other (same port).

## Docker
    docker build -t portal .
    docker run -d --name portal-manual -p 3000:3000 -v portal-data:/data portal
    docker run --rm portal node --test

Persistence: save a submission, then

    docker rm -f portal-manual
    docker run -d --name portal-manual -p 3000:3000 -v portal-data:/data portal

The submission is still listed. Before using Compose or Jenkins: `docker rm -f portal-manual`

## Docker Compose
    docker compose up -d --build
    docker compose run --rm test
    docker compose down
    docker compose up -d

`down` keeps the `portal-data` volume. `down -v` deletes it, so all submissions are lost.

## Volume
    docker volume ls
    docker volume inspect portal-data

## Jenkins
    docker build -t my-jenkins -f jenkins.Dockerfile .
    docker run -d --name jenkins -u root -p 8080:8080 -v jenkins_home:/var/jenkins_home -v /var/run/docker.sock:/var/run/docker.sock my-jenkins
    docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

The Docker socket gives Jenkins full control of the host's Docker, so use this on a lab machine only.
