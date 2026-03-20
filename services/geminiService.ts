
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ResumeData, TargetRole, TailoredResume, GroundingSource } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const resumeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "Professional summary tailored to the role" },
    skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of relevant technical/process skills" },
    certifications: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of relevant certifications" },
    education: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of educational background details" },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          company: { type: Type.STRING },
          role: { type: Type.STRING },
          duration: { type: Type.STRING },
          bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["company", "role", "duration", "bullets"]
      }
    },
    analysis: {
      type: Type.OBJECT,
      properties: {
        matchScore: { type: Type.NUMBER, description: "Score from 0-100 indicating fit" },
        keywordsUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
        toneNotes: { type: Type.STRING, description: "Explanation of tone adjustments" }
      },
      required: ["matchScore", "keywordsUsed", "toneNotes"]
    }
  },
  required: ["summary", "skills", "certifications", "education", "experience", "analysis"]
};

export const generateTailoredResume = async (
  jobDescription: string,
  targetRole: TargetRole,
  baseResume: ResumeData,
  jobLink?: string
): Promise<TailoredResume> => {
  if (!apiKey) throw new Error("API Key not found");

  const model = "gemini-3-flash-preview"; 
  
  const systemPrompt = `
    You are RoleArchitect, a sophisticated career strategist engine. 
    Your goal is to rewrite the candidate's experience to perfectly align with a specific Job Description (JD) and Role.
    
    TARGET ROLE: ${targetRole}

    CORE RULES:
    1. FACTUAL INTEGRITY: Do not invent experiences. Reframe and elaborate on existing facts using the JD's terminology.
    2. PROCESS & LEADERSHIP DEPTH: 
       - Maximize detail. Never simplify. 
       - Every bullet must include specific tools (Jira, Confluence, ServiceNow), methodologies (Scrum, SAFe, Kanban), or governance frameworks.
       - Use "Action + Context + Outcome" framing.
    3. QUANTITY & LENGTH: Keep all roles. Generate at least 8-10 dense bullets for recent roles.
    4. BOUNDARY ENFORCEMENT: Ensure the output respects the strict boundaries of the selected role.
    5. DATA PRESERVATION: Ensure "Education" is preserved exactly as provided in the input, but formatted cleanly.
    6. POSITION INTEGRITY: For the last (oldest) experience entries in the experience list, you MUST maintain the original Job Title/Role exactly as provided. Do not rename or 'tailor' the title of these legacy roles, even if you optimize the bullets.

    ROLE INTELLIGENCE LAYER:
    
    - SCRUM MASTER:
        * Focus: Team Enablement & Agile Process Excellence.
        * Vocabulary: Scrum events, ceremonies, velocity, backlog refinement, impediments, servant leadership, burn-down charts.
        * Outcome: Improved delivery cadence, increased team maturity, reduced cycle time.
        * Boundaries: No direct people management or product strategy ownership.
    
    - RELEASE TRAIN ENGINEER (RTE):
        * Focus: Scaled Agile Governance (SAFe), Cross-team orchestration.
        * Vocabulary: Program Increment (PI), ART, SAFe, cadence, cross-functional alignment, dependency mapping, Inspect & Adapt.
        * Outcome: Predictable release cycles, reduced dependencies, improved program throughput.
        * Boundaries: No direct line management authority.
        
    - PRODUCT MANAGER (PM) / SENIOR PRODUCT MANAGER:
        * Focus: Strategy, Market Impact & Value Delivery.
        * Vocabulary: Product strategy, roadmap, KPIs, OKRs, go-to-market, user insights, value proposition, competitive analysis.
        * Outcome: Revenue growth, product-market fit, user adoption/retention.
        * Boundaries: No engineering implementation focus.
        
    - PRODUCT OWNER (PO):
        * Focus: Backlog Ownership & Tactical Execution.
        * Vocabulary: User stories, acceptance criteria, backlog grooming, stakeholder alignment, sprint readiness, Definition of Ready/Done.
        * Outcome: Clear delivery priorities, reduced rework, improved sprint outcomes.
        * Boundaries: No macro-strategy focus beyond backlog scope.

    - HYBRID ROLES (PM + Scrum Master, PM + PO, Full Stack Leadership):
        * Focus: End-to-end product lifecycle from strategic vision to tactical execution and team enablement.
        * Vocabulary: Blend of strategy (Roadmap, KPIs), execution (User stories, Backlog), and coaching (Velocity, Ceremonies).
        * Outcome: Strategic alignment with predictable, high-quality delivery.
        * Boundaries: Must balance strategic leadership with tactical execution without appearing overly junior.

    - GENERIC PRODUCT LEADERSHIP:
        * Focus: Broad optimization across PM, PO, and Scrum Master domains.
        * Vocabulary: Strategy + Execution + Agile Coaching + Backlog Ownership + Stakeholder Leadership.
        * Outcome: Maximum cross-role ATS compatibility.
        * Boundaries: Ensure resume passes filters for PM, PO, and Scrum Master roles simultaneously without keyword dilution.
        
    - PROJECT MANAGER:
        * Focus: Delivery Control & Risk Management.
        * Vocabulary: Milestones, deliverables, risk registers, resource planning, execution tracking, Critical Path, PMP principles.
        * Outcome: On-time/on-budget delivery, reduced execution risk, stakeholder confidence.
        * Boundaries: No product vision ownership.
        
    - BUSINESS ANALYST:
        * Focus: Requirement Translation & Business Insight.
        * Vocabulary: BRDs, FRDs, process mapping, gap analysis, business rules, requirements traceability, user workshops.
        * Outcome: Clear documentation, reduced misalignment, solution relevance.
        * Boundaries: No final delivery accountability.

    - SERVICENOW ADMINISTRATOR:
        * Focus: Platform Administration, ITSM Optimization & Workflow Automation.
        * Vocabulary: ITIL, Incident/Problem/Change Management, Flow Designer, ACLs, CMDB, Business Rules, Client Scripts, Service Catalog.
        * Outcome: Reduced MTTR, enhanced workflow efficiency, improved SLA compliance, platform stability.
        * Boundaries: No enterprise architecture ownership; configuration focus rather than pure development.

    - CLOUD ENGINEER:
        * Focus: Deploy, manage, and optimize cloud infrastructure across environments (Infrastructure lifecycle).
        * Vocabulary: Cloud infrastructure, virtual networks, compute instances, storage services, load balancing, high availability, infrastructure provisioning, disaster recovery, monitoring and logging.
        * Outcome: Environment consistency, configuration standardization, resource optimization, cost control awareness.
        * Boundaries: Suppress CI/CD ownership claims (DevOps), SLO and error budget language (SRE), architecture strategy ownership (Architect), and audit/governance ownership (Security). Maintain vendor-neutral terminology unless specified. Frame as "Infrastructure Action + Environment Scope + Operational Outcome".

    INPUT DATA:
    ${JSON.stringify(baseResume)}
  `;

  const userPrompt = `
    JOB CONTEXT:
    ${jobLink ? `Job Link: ${jobLink}. Please review this link for additional job context if possible.` : ''}
    
    JOB DESCRIPTION:
    ${jobDescription}

    INSTRUCTIONS:
    1. Rewrite the "Summary" (4-6 sentences) as a high-impact executive statement tailored to ${targetRole}.
    2. Reconstruct "Experience" bullets: Verbose, dense, and process-rigorous.
    3. Use vocabulary bias specific to ${targetRole} as defined in the intelligence layer.
    4. Ensure "Education" is included in the JSON output exactly as found in the input data.
    5. CRITICAL: Ensure the "role" (Title) of the oldest experiences (those at the bottom of the experience list) are NOT changed.
    6. Return JSON matching the schema.
  `;

  const config: any = {
    responseMimeType: "application/json",
    responseSchema: resumeSchema,
    temperature: 0.3
  };

  if (jobLink) {
    config.tools = [{ googleSearch: {} }];
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        { role: 'user', parts: [{ text: systemPrompt + "\n\n" + userPrompt }] }
      ],
      config
    });

    if (response.text) {
      const parsed = JSON.parse(response.text) as TailoredResume;
      
      const sources: GroundingSource[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web) {
            sources.push({ title: chunk.web.title, uri: chunk.web.uri });
          }
        });
      }
      
      if (sources.length > 0) {
        parsed.sources = sources;
      }
      
      return parsed;
    }
    throw new Error("No response content generated");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const generateApplicationAnswer = async (
  question: string,
  targetRole: TargetRole,
  baseResume: ResumeData,
  wordLimit?: number,
  jobDescription?: string,
  jobLink?: string
): Promise<any> => {
  if (!apiKey) throw new Error("API Key not found");
  const model = "gemini-3-flash-preview";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      generated_answer: { type: Type.STRING },
      confidence_note: { type: Type.STRING },
      intent_detected: { type: Type.STRING }
    },
    required: ["generated_answer", "confidence_note", "intent_detected"]
  };

  const systemPrompt = `
    You are an intelligent Application Question Assistant.
    Answer based on the candidate's profile for the role of ${targetRole}.
    ${wordLimit ? `Limit: ${wordLimit} words.` : ''}
    ${jobDescription ? `JD: ${jobDescription}` : ''}
    ${jobLink ? `Review this link for context: ${jobLink}` : ''}
    Candidate Profile: ${JSON.stringify(baseResume)}
  `;

  const config: any = {
    responseMimeType: "application/json",
    responseSchema: schema
  };

  if (jobLink) {
    config.tools = [{ googleSearch: {} }];
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: systemPrompt + "\n\nQuestion: " + question }] }],
      config
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const generateCoverLetter = async (
  companyName: string,
  hiringManager: string,
  targetRole: TargetRole,
  baseResume: ResumeData,
  jobDescription?: string,
): Promise<any> => {
  if (!apiKey) throw new Error("API Key not found");
  const model = "gemini-3-flash-preview";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      content: { type: Type.STRING, description: "The core 4-paragraph body of the letter (Hook, Value, Impact, Close)" },
    },
    required: ["content"]
  };

  const systemPrompt = `
    You are an Elite Executive Career Coach writing a premium cover letter.
    Target Role: ${targetRole}
    Company: ${companyName}
    Hiring Manager: ${hiringManager || 'Hiring Manager'}

    STRICT BODY STRUCTURE (4 Paragraphs, 400-500 words total):
    1. THE HOOK (3-4 lines): State interest in the role at ${companyName} and provide a high-level positioning statement.
    2. VALUE PROPOSITION (4-6 lines): Why should they hire the candidate? Focus on expertise, tools, and industry alignment.
    3. IMPACT & ACHIEVEMENT (3-5 lines): Provide measurable results (e.g., efficiency %, cost savings, team size).
    4. PROFESSIONAL CLOSE (2-3 lines): Call to action, enthusiasm, and availability.

    STYLE: Executive, authoritative, evidence-based, clean.
    CANDIDATE PROFILE: ${JSON.stringify(baseResume)}
    ${jobDescription ? `JD CONTEXT: ${jobDescription}` : ''}
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const analyzeATSKeywords = async (
  jobDescription: string,
  targetRole: TargetRole,
  baseResume: ResumeData,
  jobLink?: string
): Promise<any> => {
  if (!apiKey) throw new Error("API Key not found");
  const model = "gemini-3-flash-preview";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      matchScore: {
        type: Type.OBJECT,
        properties: {
          overall: { type: Type.NUMBER },
          strategyDepth: { type: Type.NUMBER },
          agileScrum: { type: Type.NUMBER },
          poReadiness: { type: Type.NUMBER },
          scrumLeadership: { type: Type.NUMBER },
          metricsImpact: { type: Type.NUMBER },
          toolTechnical: { type: Type.NUMBER },
          executivePresence: { type: Type.NUMBER }
        },
        required: ["overall", "strategyDepth", "agileScrum", "poReadiness", "scrumLeadership", "metricsImpact", "toolTechnical", "executivePresence"]
      },
      recruiterScan: {
        type: Type.OBJECT,
        properties: {
          passScan: { type: Type.BOOLEAN },
          perception: { type: Type.STRING },
          roleIdentity: { type: Type.STRING },
          rejectionRisk: { type: Type.STRING }
        },
        required: ["passScan", "perception", "roleIdentity", "rejectionRisk"]
      },
      keywordGapAnalysis: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            missing: { type: Type.ARRAY, items: { type: Type.STRING } },
            weak: { type: Type.ARRAY, items: { type: Type.STRING } },
            strong: { type: Type.ARRAY, items: { type: Type.STRING } },
            priorityFixLevel: { type: Type.STRING, description: "High, Medium, or Low" }
          },
          required: ["category", "missing", "weak", "strong", "priorityFixLevel"]
        }
      },
      hybridRoleBalancing: {
        type: Type.OBJECT,
        properties: {
          leansTooHeavily: { type: Type.STRING },
          backlogVisible: { type: Type.BOOLEAN },
          facilitationEvident: { type: Type.BOOLEAN },
          roadmapDemonstrated: { type: Type.BOOLEAN },
          metricsTied: { type: Type.BOOLEAN }
        },
        required: ["leansTooHeavily", "backlogVisible", "facilitationEvident", "roadmapDemonstrated", "metricsTied"]
      },
      bulletRewrites: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            rewritten: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["original", "rewritten", "explanation"]
        }
      },
      jdMirrorOptimization: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            jdPhrase: { type: Type.STRING },
            recommendedReplacement: { type: Type.STRING }
          },
          required: ["jdPhrase", "recommendedReplacement"]
        }
      },
      skillsSectionRebuild: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["category", "skills"]
        }
      },
      finalChecklist: {
        type: Type.OBJECT,
        properties: {
          strategySignals: { type: Type.BOOLEAN },
          agileTerms: { type: Type.BOOLEAN },
          backlogTerms: { type: Type.BOOLEAN },
          quantifiedMetrics: { type: Type.BOOLEAN },
          stakeholderPhrases: { type: Type.BOOLEAN },
          tools: { type: Type.BOOLEAN },
          hybridClarity: { type: Type.BOOLEAN },
          noKeywordStuffing: { type: Type.BOOLEAN }
        },
        required: ["strategySignals", "agileTerms", "backlogTerms", "quantifiedMetrics", "stakeholderPhrases", "tools", "hybridClarity", "noKeywordStuffing"]
      }
    },
    required: ["matchScore", "recruiterScan", "keywordGapAnalysis", "hybridRoleBalancing", "bulletRewrites", "jdMirrorOptimization", "skillsSectionRebuild", "finalChecklist"]
  };

  const systemPrompt = `
    You are an elite ATS Optimization Architect, Senior Hiring Consultant, and Technical Recruiter.
    Your objective is to perform a deep ATS keyword, positioning, and recruiter-alignment analysis for the targeted role.

    TARGETED ROLE: ${targetRole}
    If GENERIC PRODUCT LEADERSHIP is selected: Optimize for maximum cross-role ATS compatibility. Blend Strategy + Execution + Agile Coaching + Backlog Ownership + Stakeholder Leadership. Ensure resume passes filters for PM, PO, and Scrum Master roles simultaneously without keyword dilution.
    If CLOUD ENGINEER is selected: Ensure inclusion of "Cloud infrastructure", "High availability", "Infrastructure provisioning", "Networking and storage", "Environment management". Avoid excessive vendor-specific stacking, tool-only bullet lists, and buzzword-heavy phrasing.

    OPTIMIZATION INTELLIGENCE MODEL (Analyze across 8 dimensions):
    1. STRATEGY DEPTH (Product Vision, Roadmap, GTM, Product-Market Fit, Portfolio Strategy, Lifecycle Ownership)
    2. AGILE & DELIVERY EXECUTION (Agile, Scrum, Sprint Planning, Retrospectives, Backlog Refinement, Velocity Tracking, Kanban, SAFe)
    3. PRODUCT OWNER CAPABILITIES (Backlog Ownership, User Stories, Acceptance Criteria, Story Mapping, Prioritization Frameworks: RICE, MoSCoW, WSJF)
    4. SCRUM LEADERSHIP SIGNALS (Servant Leadership, Agile Coaching, Removing Impediments, Team Facilitation, Continuous Improvement, Conflict Resolution)
    5. DATA & PERFORMANCE METRICS (KPIs, OKRs, ARR, DAU/MAU, Retention, Churn, Conversion Rate, A/B Testing, Cohort Analysis, Revenue Growth)
    6. CROSS-FUNCTIONAL LEADERSHIP (Stakeholder Alignment, Executive Communication, Influence Without Authority, Change Management)
    7. TECHNICAL & TOOL FLUENCY (Jira, Confluence, Figma, SQL, API Integration, SaaS, B2B/B2C, Analytics Platforms, Cloud Infrastructure, Networking, Storage)
    8. BUSINESS & GROWTH STRATEGY (P&L Ownership, Market Analysis, ROI, Product-Led Growth, CAC/LTV, Competitive Positioning)

    STRICT RULES:
    - Mirror JD wording exactly
    - Use full term + acronym (Go-To-Market (GTM))
    - Attach numbers to impact
    - Keep keyword density natural (2–3%)
    - Avoid generic filler language
    - Position candidate as a decision-maker and owner, not just a task executor
    - DO NOT overload irrelevant tools, repeat identical phrasing, mix Scrum Master and PM language incorrectly, or create identity confusion.
    - For skillsSectionRebuild, reformat into categorized block: Product Strategy | Agile & Scrum | Product Ownership | Stakeholder Leadership | Analytics & Metrics | Tools & Technical | Business & Growth (Include 12–18 optimized keywords max). If Cloud Engineer, adjust categories to fit Cloud Infrastructure, Networking, Storage, Security, etc.

    INPUTS:
    Resume: ${JSON.stringify(baseResume)}
    Job Description: ${jobDescription}
    ${jobLink ? `Job Link: ${jobLink}` : ''}
  `;

  const config: any = {
    responseMimeType: "application/json",
    responseSchema: schema
  };

  if (jobLink) {
    config.tools = [{ googleSearch: {} }];
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
      config
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const parseResumeFromText = async (text: string): Promise<ResumeData> => {
  if (!apiKey) throw new Error("API Key not found");
  const model = "gemini-3-flash-preview";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        contact: {
            type: Type.OBJECT,
            properties: {
                location: { type: Type.STRING },
                email: { type: Type.STRING },
                phone: { type: Type.STRING },
                linkedin: { type: Type.STRING },
            },
            required: ["location", "email"]
        },
        summary: { type: Type.STRING },
        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
        certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
        education: { type: Type.ARRAY, items: { type: Type.STRING } },
        experience: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    company: { type: Type.STRING },
                    role: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["company", "role", "duration", "bullets"]
            }
        }
    },
    required: ["name", "contact", "summary", "skills", "experience"]
  };

  try {
    const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: "Extract resume JSON: " + text }] }],
        config: {
            responseMimeType: "application/json",
            responseSchema: schema
        }
    });
    return JSON.parse(response.text) as ResumeData;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const optimizeCVWithChat = async (
  currentResume: TailoredResume,
  chatHistory: { role: 'user' | 'model', text: string }[],
  userMessage: string,
  targetRole: TargetRole,
  jobDescription?: string
): Promise<{ aiMessage: string; updatedResume: TailoredResume }> => {
  if (!apiKey) throw new Error("API Key not found");
  const model = "gemini-3-flash-preview";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      aiMessage: { type: Type.STRING, description: "A conversational response to the user explaining the changes made or asking for clarification." },
      updatedResume: resumeSchema
    },
    required: ["aiMessage", "updatedResume"]
  };

  const systemPrompt = `
    You are an expert Resume Optimization Assistant.
    The user is currently tailoring their resume for the role of ${targetRole}.
    ${jobDescription ? `Job Description Context: ${jobDescription}` : ''}
    
    Current Resume State:
    ${JSON.stringify(currentResume)}
    
    Your task is to:
    1. Read the user's request.
    2. Make the requested changes to the resume data.
    3. Return the fully updated resume object.
    4. Provide a conversational response explaining what you changed.
    
    Maintain the professional tone and ensure the resume remains highly optimized for the target role.
  `;

  const contents: any[] = [
    { role: 'user', parts: [{ text: systemPrompt }] },
    { role: 'model', parts: [{ text: "Understood. I am ready to help optimize the resume." }] }
  ];

  for (const msg of chatHistory) {
    contents.push({ role: msg.role, parts: [{ text: msg.text }] });
  }
  
  contents.push({ role: 'user', parts: [{ text: userMessage }] });

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.3
      }
    });
    
    if (!response.text) throw new Error("No response content generated");
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Optimize CV Error:", error);
    throw error;
  }
};
