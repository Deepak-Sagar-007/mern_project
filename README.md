# MERN To-Do App (Part 1: Git -> Jenkins -> Docker -> ECR)

## Project layout
    client/          React (Vite) frontend
    server/          Express + Mongoose API, tests
    Dockerfile       Production image (API + built React app)
    Dockerfile.test  Image used to run tests in Jenkins
    docker-compose.yml  App + MongoDB for local use
    Jenkinsfile      CI pipeline

MongoDB is not inside the app image. The app reads its address from `MONGO_URI`.

## 1. Run locally
With Docker: `docker compose up --build`, then open http://localhost:5000

Without Docker (needs Node 22 and MongoDB), in two terminals:

    cd server && npm install && npm run dev
    cd client && npm install && npm run dev     # http://localhost:5173

## 2. Push to Git
Create an empty repository on GitHub, then:

    git init
    git add .
    git commit -m "Initial MERN todo app"
    git branch -M main
    git remote add origin https://github.com/<you>/todo-app.git
    git push -u origin main

Keep the `package-lock.json` files committed; the Docker build needs them.

## 3. Create the ECR repository

    aws ecr create-repository --repository-name todo-app --region ap-south-1

## 4. Set up Jenkins (Ubuntu EC2, t3.medium or larger suggested)
1. Install Jenkins (follow https://www.jenkins.io/doc/book/installing/linux/ for the current Java and apt steps).
2. Install Docker and the AWS CLI v2 on the same machine.
3. Let Jenkins use Docker: `sudo usermod -aG docker jenkins && sudo systemctl restart jenkins`
   (this gives Jenkins root-level control of the machine, so keep it restricted).
4. Install plugins: Pipeline, Git, GitHub, Timestamper.
5. Security group: port 22 from your IP only. Port 8080 must be reachable by you and by
   GitHub's webhook servers (ranges under "hooks" at https://api.github.com/meta).

## 5. Give Jenkins permission to push to ECR
Create an IAM role for EC2 with this policy (replace the account ID and region),
then attach it to the Jenkins instance:

    {
      "Version": "2012-10-17",
      "Statement": [
        { "Effect": "Allow", "Action": "ecr:GetAuthorizationToken", "Resource": "*" },
        {
          "Effect": "Allow",
          "Action": [
            "ecr:BatchCheckLayerAvailability",
            "ecr:InitiateLayerUpload",
            "ecr:UploadLayerPart",
            "ecr:CompleteLayerUpload",
            "ecr:PutImage",
            "ecr:BatchGetImage"
          ],
          "Resource": "arn:aws:ecr:ap-south-1:123456789012:repository/todo-app"
        }
      ]
    }

If Jenkins is not on EC2, install the "AWS Credentials" plugin, add an IAM user's keys as a
credential with ID `aws-ecr`, and wrap the three push commands in the Jenkinsfile:

    script {
      withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws-ecr']]) {
        // the three sh commands
      }
    }

## 6. Edit the Jenkinsfile
Set `AWS_REGION`, `AWS_ACCOUNT_ID` and `ECR_REPO`, then commit and push.

## 7. Create the pipeline job
1. New Item -> Pipeline.
2. Tick "GitHub hook trigger for GITScm polling".
3. Definition: "Pipeline script from SCM" -> Git -> your repo URL, branch `*/main`,
   script path `Jenkinsfile`. For a private repo, add a GitHub token as the credential.
4. Click "Build Now" once.

## 8. Add the GitHub webhook
Repo -> Settings -> Webhooks -> Add webhook
- Payload URL: `http://<jenkins-public-ip>:8080/github-webhook/` (keep the trailing slash)
- Content type: `application/json`
- Events: just the push event
gggggsdhsdsddsjdsdshsjsjdsjjddsdsdfgsgdf

Using HTTPS for Jenkins is recommended beyond a learning setup.

## 9. Check
Push any commit. Jenkins should start a build, and then:

    aws ecr list-images --repository-name todo-app --region ap-south-1

## Common errors
| Error | Fix |
|---|---|
| permission denied on docker.sock | Repeat step 4.3 |
| Unable to locate credentials | IAM role not attached (step 5) |
| repository does not exist | Name or region differs between ECR and Jenkinsfile |
| Webhook fails or times out | Port 8080 blocked, or wrong URL |
