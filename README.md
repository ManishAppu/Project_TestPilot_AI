# TestPilot AI 

## Overview

TestPilot AI is an autonomous AI-powered software testing platform that transforms Business Requirements Documents (BRDs) into executable automated tests.

The current implementation uses AI Agents to understand requirements from a BRD, generate test cases, create execution plans, dynamically generate Playwright automation scripts, and execute those tests automatically using UiPath workflows.

The solution combines AI Agents, UiPath Maestro orchestration, UiPath RPA workflows, and Playwright automation into a single end-to-end testing framework.

---

## Architecture Flow

```text
Business Requirements Document (BRD)
                ↓
      Requirement Analysis Agent
                ↓
       Test Case Generator Agent
                ↓
      Playwright Execution Planner Agent
                ↓
     Playwright Script Generator Agent
                ↓
         UiPath RPA Workflow
                ↓
      Generated Playwright Scripts
                ↓
         Playwright Execution
                ↓
         Test Report Generation
```

---

## Key Features

* BRD understanding and requirement extraction using AI.
* Automatic functional test case generation.
* Dynamic execution planning.
* Automatic Playwright script generation.
* End-to-end automated test execution.
* Test report generation.
* Multi-agent orchestration using UiPath Maestro.

---

## Repository Structure

```text
TESTPILOT AI HACKATHON PROJECT
│
├── Architecture
│   ├── Architecture Diagram.drawio
│   └── Architecture Diagram.jpg
│
├── Blueprint
│   └── TestPilot_AI_Hackathon_Blueprint.pdf
│
├── Project_Code
│   │
│   ├── Agentic Automation
│   │   ├── Requirement Agent Package
│   │   ├── Test Case Generator Agent Package
│   │   ├── Playwright Execute Planner Agent Package
│   │   └── Playwright Script Generator Agent Package
│   │
│   ├── Maestro Process
│   │   └── Maestro BPMN Process Package
│   │
│   └── RPA Workflows
│       ├── PDF Extraction Workflow Package
│       └── Playwright Execution Workflow Package
│
├── Sample BRD
│   ├── sample_brd.pdf
│   └── Sample_SauceDemo_BRD.pdf
│
├── Test_Script
│   ├── node_modules
│   ├── Test_Case_Report
│   ├── Test_Script_JS_Code
│   ├── test-results
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

---

## Components

### Requirement Analysis Agent

Understands the BRD and extracts:

* Business workflows
* User journeys
* Functional requirements
* Validation rules
* Application modules

### Test Case Generator Agent

Generates:

* Positive test cases
* Negative test cases
* Validation scenarios
* Boundary conditions

### Playwright Execution Planner Agent

Creates a standardized execution plan containing:

* Test data
* Execution steps
* Validation steps
* Expected results
* Dependencies

### Playwright Script Generator Agent

Generates executable Playwright `.spec.js` scripts dynamically from execution plans.

### UiPath RPA Workflows

Responsible for:

* PDF extraction
* Script creation
* Playwright execution
* Report generation

### UiPath Maestro

Acts as the orchestration layer coordinating all AI agents and workflows.

---

## Technologies Used

* UiPath Maestro
* UiPath AI Agents
* UiPath Studio
* UiPath Orchestrator
* Playwright
* JavaScript
* Node.js
* PowerShell
* JSON
* PDF Processing

---

## Current Scope

Current capabilities include:

* BRD-based requirement understanding.
* Dynamic test generation.
* Automatic Playwright script creation.
* Automated browser execution.
* HTML report generation.
* Support for approximately 45 generated test cases per execution cycle.

---

## Future Enhancements

* Understand applications directly from an application URL.
* Automatically crawl web applications and discover workflows.
* Generate larger test suites through batching techniques.
* Support API testing.
* Support mobile application testing.
* Support desktop application testing.
* Introduce self-healing selectors.
* CI/CD integration.

---

## Vision

TestPilot AI is being developed as an autonomous testing product capable of understanding applications, generating tests, executing validations, and maintaining automation suites with minimal human intervention.


From requirements to execution - autonomous software testing.