export type Certification = {
  category: string;
  name: string;
  issuer: string;
  description: string;
  image: string;
  href: string | null;
};

export const certifications: Certification[] = [
  { category: "Databricks", name: "Databricks Certified Generative AI Engineer Associate", issuer: "Databricks", description: "Building and deploying generative AI solutions.", image: "/certs/databricks-genai.png", href: "https://credentials.databricks.com/27e3f1fc-432c-4ffe-b0a6-46601051f4d8#acc.Vcuf8avp" },
  { category: "Databricks", name: "Databricks Certified Machine Learning Associate", issuer: "Databricks", description: "Machine learning workflows on Databricks.", image: "/certs/databricks-ml.png", href: "https://credentials.databricks.com/2c63a8c6-229d-431b-8894-da349420c73d" },
  { category: "Microsoft Azure", name: "Azure Data Scientist Associate (DP-100)", issuer: "Microsoft", description: "Designing and implementing data science solutions on Azure.", image: "/certs/dp-100.png", href: "https://www.credly.com/badges/c9f533e8-6c77-4876-b841-457fd7032bec/public_url" },
  { category: "Microsoft Azure", name: "Azure AI Fundamentals (AI-900)", issuer: "Microsoft", description: "Foundational knowledge of Azure AI services.", image: "/certs/ai-900.png", href: "https://www.credly.com/badges/068e934e-def2-43d4-8dba-8f208da9470a/public_url" },
  { category: "Microsoft Azure", name: "Azure Fundamentals (AZ-900)", issuer: "Microsoft", description: "Core Azure cloud services and solutions.", image: "/certs/az-900.png", href: "https://www.credly.com/badges/b253c4c8-b41c-42eb-9a35-095121cccfec/public_url" },
  { category: "AWS", name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", description: "Foundational knowledge of the AWS Cloud.", image: "/certs/aws-ccp.jpg", href: null },
  { category: "DeepLearning.AI", name: "Multi AI Agent Systems with CrewAI", issuer: "DeepLearning.AI", description: "Building multi-agent systems.", image: "/certs/crewai.png", href: "https://learn.deeplearning.ai/accomplishments/ce306b37-ba98-4dd5-bf95-f0c83ef13e6c?usp=sharing" },
];
