export const DOMAIN_STATS = [
  { domain: 'Networking', accuracy: 78, answered: 32 },
  { domain: 'Storage', accuracy: 45, answered: 20 },
  { domain: 'Compute', accuracy: 82, answered: 28 },
  { domain: 'Security', accuracy: 54, answered: 24 },
  { domain: 'Migration', accuracy: 38, answered: 16 },
  { domain: 'Cost Optimization', accuracy: 91, answered: 22 },
]

export const MOCK_QUESTIONS = [
  {
    id: 1,
    stem: 'A company needs to connect its on-premises data center to AWS with consistent network performance and a minimum of 10 Gbps bandwidth. Which solution should the Solutions Architect recommend?',
    options: {
      A: 'AWS Site-to-Site VPN with BGP routing',
      B: 'AWS Direct Connect with a hosted connection',
      C: 'AWS Direct Connect with a dedicated connection',
      D: 'AWS Transit Gateway with VPN attachments',
    },
    correct_answer: 'C',
    explanation:
      'AWS Direct Connect dedicated connections support 1, 10, or 100 Gbps and provide consistent, low-latency performance. Hosted connections are capped at 10 Gbps without guaranteed bandwidth. Site-to-Site VPN traverses the public internet, introducing variable latency.',
    domain_tag: 'Networking',
  },
  {
    id: 2,
    stem: 'User-uploaded images are accessed frequently for the first 30 days, then rarely, but must be retained for 7 years. Which S3 lifecycle policy minimizes cost?',
    options: {
      A: 'Transition to S3 Intelligent-Tiering after 30 days',
      B: 'Transition to S3 Standard-IA after 30 days, then Glacier Deep Archive after 90 days',
      C: 'Transition to S3 Glacier Instant Retrieval after 30 days',
      D: 'Keep in S3 Standard for 7 years with versioning enabled',
    },
    correct_answer: 'B',
    explanation:
      'S3 Standard-IA is cost-effective for infrequently accessed data that still needs retrieval within milliseconds. Glacier Deep Archive offers the lowest storage cost ($0.00099/GB/month) for long-term compliance retention where 12-hour retrieval is acceptable.',
    domain_tag: 'Storage',
  },
  {
    id: 3,
    stem: 'A solutions architect must centralize API call logging across all accounts and regions in an AWS Organization. Which approach satisfies this requirement with the least operational overhead?',
    options: {
      A: 'AWS Config aggregator with multi-account multi-region data aggregation',
      B: 'Amazon CloudWatch Logs with cross-account subscription filters to a central account',
      C: 'AWS CloudTrail organization trail writing to an S3 bucket in a dedicated logging account',
      D: 'AWS Security Hub with cross-account findings aggregation enabled',
    },
    correct_answer: 'C',
    explanation:
      'An organization trail automatically captures API activity across all member accounts and regions. Delivering logs to a dedicated logging account — with restricted write access — prevents tampering by member account administrators.',
    domain_tag: 'Security',
  },
  {
    id: 4,
    stem: 'An application runs on EC2 instances behind an ALB. Traffic spikes unpredictably and the team wants to reduce cost during quiet periods. What is the most cost-effective scaling strategy?',
    options: {
      A: 'Scheduled scaling based on historical traffic patterns',
      B: 'Target tracking scaling policy on average CPU utilization',
      C: 'Step scaling based on custom CloudWatch alarms',
      D: 'Predictive scaling with a minimum fleet of On-Demand instances',
    },
    correct_answer: 'B',
    explanation:
      'Target tracking automatically adds and removes capacity to keep a chosen metric (e.g. CPU at 50%) at a target value. It reacts to actual load, handles unpredictable spikes well, and scales in aggressively during quiet periods — minimising cost without manual tuning.',
    domain_tag: 'Compute',
  },
  {
    id: 5,
    stem: 'A company is migrating a 40 TB on-premises database to AWS. The network link is 100 Mbps and is 70% utilised. The migration must complete within two weeks. Which service should the architect use?',
    options: {
      A: 'AWS DataSync over Direct Connect',
      B: 'AWS Snowball Edge Storage Optimized',
      C: 'AWS Database Migration Service over the internet',
      D: 'Amazon S3 Transfer Acceleration',
    },
    correct_answer: 'B',
    explanation:
      'At 100 Mbps with 70% utilisation, only ~30 Mbps is available — roughly 3.2 TB/day. Transferring 40 TB would take ~13 days, with no buffer for retries. Snowball Edge (80 TB usable) ships within days and transfers data physically, reliably meeting the two-week window.',
    domain_tag: 'Migration',
  },
]

export const MOCK_MISSED = [
  {
    ...MOCK_QUESTIONS[1],
    user_answer: 'A',
  },
  {
    ...MOCK_QUESTIONS[3],
    user_answer: 'A',
  },
  {
    ...MOCK_QUESTIONS[4],
    user_answer: 'C',
  },
]

export const MOCK_DOCUMENTS = [
  {
    id: 1,
    filename: 'aws-sap-c02-study-guide.pdf',
    title: 'AWS SAP-C02 Study Guide',
    source_type: 'pdf',
    domain_tags: ['Networking', 'Storage', 'Compute', 'Security'],
    status: 'active',
    chunks: 312,
    created_at: '2024-01-08',
  },
  {
    id: 2,
    filename: 'aws-well-architected-framework.pdf',
    title: 'AWS Well-Architected Framework',
    source_type: 'pdf',
    domain_tags: ['Cost Optimization', 'Security'],
    status: 'active',
    chunks: 148,
    created_at: '2024-01-09',
  },
  {
    id: 3,
    filename: 'migration-whitepaper.pdf',
    title: 'AWS Migration Whitepaper',
    source_type: 'pdf',
    domain_tags: ['Migration'],
    status: 'active',
    chunks: 94,
    created_at: '2024-01-10',
  },
  {
    id: 4,
    filename: 'networking-deep-dive.txt',
    title: 'Networking Deep Dive Notes',
    source_type: 'text',
    domain_tags: ['Networking'],
    status: 'archived',
    chunks: 0,
    created_at: '2024-01-05',
  },
]
