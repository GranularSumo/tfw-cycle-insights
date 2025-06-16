# TFW Dissertation Project

[![Pipeline Status](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/badges/main/pipeline.svg)](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/pipelines?page=1&scope=all&ref=main)
[![coverage report](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/badges/main/coverage.svg)](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/commits/main) 
[![Latest Release](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/badges/release.svg)](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/releases) 


## 🚀 Getting Started

```bash
git clone git@git.cardiff.ac.uk:c24023996/tfw-transport-information.git
```

## Contents:
[TOC]

## 🛠️ Initial IntelliJ Setup

### Set up style formatting

1. Install **CheckStyle-Idea** plugin  
2. **Settings → Editor → Code Style**  
3. Click ⚙️ → _Import Scheme → Checkstyle Configuration_  
4. Select `Config/checkstyle/checkstyle.xml` → **Apply** 

### Set up code formatting on save

1. **Settings → Tools → Actions on Save**  
2. Enable **Reformat code**  
3. Click **Apply**  

With this enabled, saving any file will automatically format it according to your Checkstyle rules before you commit.

### Set up server live reload

1. **Settings → Build, Execution, Deployment → Compiler**  
2. Enable **Build project automatically**  
3. **Settings → Advanced Settings**  
4. Enable **Allow auto-make to start even if application is currently running**  
5. Click **Apply**  

## 🏠 Local Development

> This section will be updated once we have fully set up the project, this is just an example of how this will work for now.

We run the Spring Boot app locally like everyone is used to, but use docker containers to act as the database and any other dependencies so we don't have to connect to the real ones. This just means that everyone will have everything running on their local machines without having to install any dependencies themselves.

### Prerequisites

- Docker & Docker Compose installed on your local machine

#### 1. Where to find the setup files:
***This part hasn't been done yet so don't worry for now***

[link to a infra repo?]()

#### 2. Run the dependencies

The docker compose file has not been created yet, but once it has this will just be a case of running the command 

> `docker-compose -f docker-compose-dev.yml up -d`

this will start the database container and any other dependencies that we need to run the app locally.

#### 3. Run the app

just run the app like normal. There will be profiles set up in the spring boot project that will automatically switch to the dev profile when you're working locally so there will be no need to set up the database connection and stuff like that.

#### 4. Tear down the containers

When you're done working for the day run this command to stop the containers from running until your next coding session:

> `docker-compose -f docker-compose.dev.yml down`


### Changes to the Database Structure

If there has been changes made to the database structure by you, or any changes that you're pulling from main then you will need to run this command:

> `docker-compose -f docker-compose.dev.yml down -v`

This will stop the container from running and delete the volumes so that the database can be re-initialised.

then you can re-run:

> `docker-compose -f docker-compose-dev.yml up -d`

to start up the new version of the database.


## 🤖 Pipeline Info

### Details

The CI pipeline will run tests on every commit for all feature branches. If any tests fail on the branch, merging gets blocked until the branch is fixed and tests pass again.

- **Push early & often**: Commit and push frequently—even small, incremental changes help surface issues quickly.  
- Tiny commits are fine (and encouraged); they keep the pipeline green and make reviews smoother.

### CI Workflow

```mermaid
flowchart TB
 subgraph FeatureBranch["Feature Branches"]
        B["Work on feature / bugfix"]
        A["Developer"]
        C["Push commits"]
        D["Unit Tests, Lint, Coverage"]
        E["Open MR to main"]
        F["Re-run tests on MR"]
        G{"All tests pass?"}
        H["Code review & approval"]
        I{"Approved?"}
        J["Merge into main"]
  end
 subgraph Preprod["Main → Preprod"]
        K["Build & tag image: CI_REGISTRY_IMAGE:preprod-SHA"]
        L["Push image to GitLab Registry"]
        M["Run E2E tests on preprod image"]
        N["Deploy to shared staging environment"]
  end
 subgraph ReleasePrep["Weekly Sprint Review"]
        O{"Ready to release?"}
        Hotfix["Hotfix"]
        Q["Manual promote-to-prod MR"]
  end
 subgraph Production["Production"]
        R["Smoke tests on prod MR"]
        S["Merge into production"]
        T["Tag image: CI_REGISTRY_IMAGE:prod-CI_COMMIT_TAG"]
        U["Push prod image to registry"]
        V["Deploy to production - Blue/Green behind NGINX"]
  end
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G -- No --> B
    G -- Yes --> H
    H --> I
    I -- No --> B
    I -- Yes --> J
    J --> K
    K --> L
    L --> M
    M --> N
    N --> O
    O -- No --> Hotfix
    Hotfix --> O
    O -- Yes --> Q
    Q --> R
    R --> S
    S --> T
    T --> U
    U --> V
  ```

### Step by step

1. Create a feature branch
2. Work on your feature
3. Make a commit
4. Push each commit to the remote feature branch
5. Automated tests run against every commit
6. Once your feature is ready, open a Merge Request into main
7. Approver reviews the code
8. When approved, the merge triggers a new docker image to be built with a 'preprod' tag & deploys to a staging environment, web driver tests are then run on this.
10. The docker image is saved to the container registry
11. After passing automated checks, will have to manually approve the code to be deployed into production branch during our weekly sprint review to make sure that the app **NEVER** breaks

12. **realistically something will probably break anyway ˙◠˙**
13. The merge triggers another docker image to be built - this time it gets tagged with 'release' so that we can easily refer back to it if we need to rollback the release
14. This image is also saved to the registry
15. The image is deployed to the production server 
14. `The new version of the app is now live`

## 📋 Guidelines / Best Practices

### Branch Naming Convention

To make sure that the CI rules get triggered, name your branches using this pattern:

`<type>/<description>`

- `<type>`: The type tag must be one of these, pick one of the following tags

  - `feature` - This tag is for all the feature branches, it will just act as a trigger for automated testing etc.

  - `bugfix` - This has the same rules as the `feature` tag, but it's for small things like spelling mistakes and stuff like that.

  - `hotfix` - This tag will specifically be reserved for when something has broken the production branch and needs an urgent fix.

    > ***The `hotfix` tag will bypass the main branch rules and all checks. It will only be used in extreme circumstances like if we break something 5 minutes before a demo***  

- `<description>`: A short description of what the code does or changes, all lowercase, separated by hyphens. (e.g. `add-login-page`)

**Examples**
- `feature/add-login-page`
- `bugfix/fix-typo-on-home`
- `hotfix/putting-out-the-fire-in-the-server-room`

---

### Other Things 

- **Pull from main** before every merge request.
- **Keep branches focused**: try to keep each branch focused on a single issue or feature so that we can easily find and fix any problems that gets past testing and breaks everything.  
- **Try to make sure that all tests pass locally** before pushing.
- **Merge reviews** should be as thorough as possible and we should leave detailed comments if we don't accept the requests so that the person working on the issue can easily complete their work

## 🌐 Environments & Instances

### Info 

Here we can list all links for the project like instances hosting the production application, test environments,
database ip addresses, etc.

``We can figure out how to store all of the sensitive data like ssh keys that we all need access to at a later time.``

### Links
- [This is a test link so that i remember how to add them](https://google.com)



