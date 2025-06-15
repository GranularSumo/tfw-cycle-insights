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


## 🤖 Pipeline Info

### Details

The CI pipeline will run tests on every commit for all feature branches. If any tests fail on the branch, merging gets blocked until the branch is fixed and tests pass again.

- **Push early & often**: Commit and push frequently—even small, incremental changes help surface issues quickly.  
- Tiny commits are fine (and encouraged); they keep the pipeline green and make reviews smoother.



<details><summary>Click show diagram</summary>

### CI Workflow

```mermaid
flowchart TD
  A[Create feature branch] --> B[Work on feature]
  B --> C[Make a commit]
  C --> D[Push commit to remote feature branch]
  D --> E[Automated tests run]
  E --> F{Feature complete?}
  F -- No --> B
  F -- Yes --> G[Open Merge Request to `main`]
  G --> H[Code review by approver]
  H --> I{Approved?}
  I -- No --> X[Fix issues based on approver comments]
  X --> G
  I -- Yes --> J[Merge into `main`]
  J --> K[Web-driver & CI tests]
  K --> L{Did all tests pass?}
  L -- Yes --> M{Manual trigger}
  M --> N[New version deployed to production]
  L -- No --> O[Test failure: deployment blocked]
  O --> P[Create bugfix branch off `main`]
  P --> Q[Work on bugfix]
  Q --> R[Make a commit]
  R --> S[Push & Automated tests run]
  S --> T{Did bugfix tests pass?}
  T -- No --> Q
  T -- Yes --> U[Merge bugfix into `main`]
  U --> M
  ```

</details>


### Step by step

1. Create a feature branch
2. Work on your feature
3. Make a commit
4. Push each commit to the remote feature branch
5. Automated tests run against every commit
6. Once your feature is ready, open a Merge Request into main
7. Approver reviews the code
8. When approved, merge into main gets triggered, which also triggers web-driver & CI tests
9. After passing automated checks, someone will have to manually approve the code to be deployed into production environment to make sure that the app **NEVER** breaks 
10. ``realistically something will probably break anyway ˙◠˙``
11. New code is now deployed to the production environment

## 📋 Guidelines / Best Practices

### Branch Naming Convention

To make sure that the CI rules get triggered, name your branches using this pattern:

`<type>/<description>`

- `<type>`: The type tag must be one of these, pick one of the following tags

  - `feature` - This tag is for all the feature branches, it will just act as a trigger for automated testing etc.

  - `bugfix` - This is basically the same thing as the feature tag, but for small things like spelling mistakes and stuff like that.

  - `hotfix` - This tag will specifically be reserved for when something is broken on main and needs an urgent fix before the new version can be deployed.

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



