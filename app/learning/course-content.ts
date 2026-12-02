export type CourseSection = {
  heading: string;
  body: string;
  code?: string;
};

export type CourseReference = {
  title: string;
  url: string;
};

export type CourseModule = {
  slug: string;
  title: string;
  description: string;
  level: "Beginner" | "Intermediate";
  minutes: number;
  sections: CourseSection[];
  references: CourseReference[];
};

export const courseModules: CourseModule[] = [
  {
    slug: "mainframe-foundations",
    title: "Mainframe and z/OS Foundations",
    description: "Understand the platform, workloads, logical partitions, and core z/OS services.",
    level: "Beginner",
    minutes: 25,
    sections: [
      {
        heading: "1. What a mainframe does",
        body: "A mainframe is an enterprise computing platform designed to run many workloads reliably and concurrently. Banks, airlines, governments, and other organizations use it for high-volume transaction processing, batch work, and shared data services. Its value comes from the complete system: hardware, operating system, software, operations, and controls.",
      },
      {
        heading: "2. Hardware and logical partitions",
        body: "A physical IBM Z system can host multiple logical partitions (LPARs). Each LPAR runs as a separately managed system with allocated processor, memory, and I/O resources. A sysplex can coordinate multiple z/OS systems, but it does not remove the need to understand which system and environment you are working in.",
      },
      {
        heading: "3. The z/OS control program and subsystems",
        body: "The base control program manages system resources and provides foundational services. Subsystems such as JES2, TCP/IP, Db2, and CICS provide additional capabilities. Operators and system programmers use documented interfaces to configure and monitor these components; exact procedures are installation-specific.",
      },
      {
        heading: "4. Batch and online work",
        body: "Batch work is submitted for execution and commonly processes files or scheduled business workloads. Online transaction systems serve requests interactively. Both can share data and platform resources, so workload classes, service policies, and operational windows help an installation manage demand.",
      },
      {
        heading: "5. Environments and operational discipline",
        body: "Development, test, and production environments can look similar while having very different data, permissions, and consequences. Confirm the system name, user ID, and change authorization before acting. Prefer read-only inspection first, follow local runbooks, and record changes through the approved change-management process.",
      },
    ],
    references: [
      { title: "Mainframe Open Education: What is a mainframe today?", url: "https://open-mainframe-project.gitbook.io/mainframe-open-education-project/chapter-1-what-is-a-mainframe-today" },
      { title: "IBM z/OS 3.2 documentation", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
    ],
  },
  {
    slug: "tso-ispf",
    title: "TSO/ISPF and Data Sets",
    description: "Navigate interactive z/OS work, understand data set naming, and use ISPF carefully.",
    level: "Beginner",
    minutes: 30,
    sections: [
      {
        heading: "1. TSO and ISPF roles",
        body: "TSO provides interactive access to z/OS services. ISPF supplies panels and utilities for common tasks such as editing data sets, browsing job output, and navigating menus. A 3270 emulator displays the terminal session; its keys and behavior may depend on the emulator and site configuration.",
      },
      {
        heading: "2. Data set names and members",
        body: "A data set name is made of qualifiers separated by periods, for example USERID.JCL.DAILY. A partitioned data set or PDSE can contain named members; a sequential data set holds a single sequence of records. A catalog helps locate a data set, while access rules determine who may use it.",
      },
      {
        heading: "3. Record formats and allocation",
        body: "Mainframe data sets have attributes such as record format, logical record length, and block size. These attributes must suit the program and data being stored. Allocation may specify a volume directly or use SMS policies; follow your organization's naming, retention, and storage standards rather than guessing values.",
      },
      {
        heading: "4. Browse, edit, and save",
        body: "Use browse for inspection and edit only when you are authorized to change the member. ISPF line commands and primary commands differ; verify the command area and member before saving. Keep a known-good copy or use the site's source-control and promotion process for important changes.",
      },
      {
        heading: "5. Safe navigation habits",
        body: "Confirm the current data set and member in the panel title before editing. Avoid submitting a job simply to see what it does, and do not edit production libraries outside approved controls. If a data set is missing or locked, check the catalog and access procedures instead of creating a similarly named replacement.",
      },
    ],
    references: [
      { title: "IBM z/OS 3.2 documentation", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
      { title: "Mainframe Open Education: foundational technology", url: "https://open-mainframe-project.gitbook.io/mainframe-open-education-project/chapter-2-mainframe-101-foundational-technology" },
    ],
  },
  {
    slug: "jcl-fundamentals",
    title: "JCL Fundamentals",
    description: "Read JOB, EXEC, and DD statements, manage data set dispositions, and interpret return codes.",
    level: "Beginner",
    minutes: 30,
    sections: [
      {
        heading: "1. A job describes work",
        body: "Job Control Language (JCL) describes a batch job to z/OS and its job entry subsystem. A JOB statement identifies the job and supplies installation-specific accounting and class information. An EXEC statement starts a program or procedure, and DD statements describe the data and output used by a step.",
      },
      {
        heading: "2. Steps, programs, and procedures",
        body: "A job can have multiple steps, each with its own EXEC and DD statements. A step can run a program directly or call a cataloged procedure. Procedures reduce repetition; symbolic parameters allow selected values to be supplied or overridden without editing the shared procedure.",
      },
      {
        heading: "3. Data definition and disposition",
        body: "DD statements connect a program's logical file name to a data set, spool output, or temporary work file. DISP describes a data set's status before execution and the action to take afterward. The right disposition depends on whether the data set is new, already exists, or must be retained; check the installation's standards before submitting.",
      },
      {
        heading: "4. Reading job output",
        body: "JES output commonly includes the submitted JCL, system messages, program messages, and a final condition code or abend. A JCL conversion or allocation error can stop work before the program runs. Compare the message identifier and step name with the relevant manual before changing the job.",
      },
      {
        heading: "5. A small illustrative job",
        body: "This example shows the basic statement relationship. A real job card, data set name, class, and output policy must match the target installation.",
        code: "//REPORT  JOB (ACCT),'DAILY REPORT'\n//STEP1   EXEC PGM=IEFBR14\n//OUTPUT  DD  SYSOUT=*",
      },
    ],
    references: [
      { title: "IBM z/OS 3.2 documentation library", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
      { title: "Open Mainframe Project COBOL course (includes z/OS labs)", url: "https://github.com/openmainframeproject/cobol-programming-course" },
    ],
  },
  {
    slug: "jes2-essentials",
    title: "JES2 and Batch Job Processing",
    description: "Follow a job through JES2, understand spool and output, and diagnose common batch states.",
    level: "Beginner",
    minutes: 30,
    sections: [
      {
        heading: "1. What JES2 does",
        body: "JES2 accepts work for z/OS, manages job input and output queues, and coordinates the flow of batch jobs to the system. It operates independently of individual application programs. Job selection and routing depend on installation configuration and available resources.",
      },
      {
        heading: "2. From submission to execution",
        body: "A submitted job is read and converted, then selected for execution according to its class, priority, and system policy. JES2 presents the job to z/OS for execution and tracks the resulting status. A job waiting in a queue is not necessarily broken; it may be held by a class, dependency, resource, or schedule.",
      },
      {
        heading: "3. Spool and output",
        body: "JES2 spool stores job input and output while jobs move through processing. Output classes and destinations influence where output is kept or routed. Spool capacity is a shared operational resource, so do not purge or reroute another user's output without authorization.",
      },
      {
        heading: "4. Read the right messages",
        body: "JESMSGLG records job and JES messages, JESJCL shows the JCL after conversion, and JESYSMSG contains system allocation and execution messages. Application output may be in SYSOUT data sets. The first useful error often appears before the final non-zero condition code.",
      },
      {
        heading: "5. Troubleshoot without changing production",
        body: "Record the job name, job ID, system, current status, and failing step. Distinguish a JCL error from a program return code or abend. Use read-only displays and approved SDSF panels first; consult operations staff before issuing commands that alter queues, classes, or spool.",
      },
    ],
    references: [
      { title: "IBM z/OS JES2 documentation", url: "https://www.ibm.com/docs/en/zos/3.2.0?topic=zos-jes2" },
      { title: "IBM z/OS 3.2 documentation library", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
    ],
  },
  {
    slug: "cobol-on-zos",
    title: "COBOL Programming on z/OS",
    description: "Learn COBOL program structure, records, files, compilation, and batch execution basics.",
    level: "Beginner",
    minutes: 35,
    sections: [
      {
        heading: "1. Program structure",
        body: "A COBOL program is divided into identification, environment, data, and procedure divisions as needed. The data division describes records and working storage; the procedure division contains executable logic. Compiler options and language levels are installation decisions, so confirm them before adopting examples.",
      },
      {
        heading: "2. Data descriptions and records",
        body: "COBOL data descriptions define names, levels, types, sizes, and picture clauses. A record layout must agree with the file or interface that supplies it. Packed decimal and display numeric data have different storage representations; validate field definitions against the copybook and interface contract.",
      },
      {
        heading: "3. Files and copybooks",
        body: "File-control declarations connect logical file names to input and output descriptions. Copybooks share record layouts and declarations between programs. Treat a copybook change as an interface change: identify affected programs and coordinate recompilation and testing.",
      },
      {
        heading: "4. Compile, link, and run",
        body: "A typical workflow compiles source into object code, links it with required modules, and runs the resulting program as a batch step or service component. JCL supplies the program's data sets and runtime environment. Examine compiler messages, link-edit diagnostics, return codes, and test output separately.",
      },
      {
        heading: "5. Test the data paths",
        body: "Use representative test records, including boundary values, invalid input, and empty or end-of-file conditions. Check numeric conversions, file status handling, and output record layout. Keep test data non-production and use the project's approved test and promotion process.",
      },
    ],
    references: [
      { title: "Open Mainframe Project COBOL Programming Course", url: "https://github.com/openmainframeproject/cobol-programming-course" },
      { title: "Mainframe Open Education: courses and tutorials", url: "https://open-mainframe-project.gitbook.io/mainframe-open-education-project/additional-mainframe-resources/courses-tutorials-manuals" },
    ],
  },
  {
    slug: "storage-dfsms",
    title: "z/OS Storage and DFSMS Fundamentals",
    description: "Understand data sets, catalogs, SMS classes, DASD, tape, and storage lifecycle controls.",
    level: "Intermediate",
    minutes: 35,
    sections: [
      {
        heading: "1. Data sets and volumes",
        body: "z/OS applications commonly store data in sequential, partitioned, VSAM, and other data set organizations. DASD provides direct-access storage; tape is used for selected backup, archive, and processing workflows. A data set name alone does not tell you its record format, organization, or retention requirements.",
      },
      {
        heading: "2. Catalogs and allocation",
        body: "Catalogs map data set names to their locations and related information. Allocation can use explicit volume information or Storage Management Subsystem (SMS) policy. If a data set cannot be found, verify the exact name and catalog context before assuming that it should be created again.",
      },
      {
        heading: "3. SMS policy classes",
        body: "SMS uses classes and policies to guide data placement and management. Data class can describe allocation attributes, storage class expresses performance and availability requirements, and management class can guide migration, backup, and retention. Automated Class Selection routines apply local policy; assigning a class is not a substitute for understanding its effects.",
      },
      {
        heading: "4. VSAM and application expectations",
        body: "VSAM provides record-oriented organizations such as key-sequenced, entry-sequenced, and relative-record data sets. Programs depend on key definitions, record sizes, and access methods. Changes to VSAM definitions or production data should be planned, backed up, and tested under the local change process.",
      },
      {
        heading: "5. Lifecycle, capacity, and recovery",
        body: "Storage operations balance performance, availability, capacity, backup, migration, and retention. Review the data owner's requirements before changing expiration or management policy. Use monitoring and approved recovery procedures to diagnose space or access problems; never delete or migrate production data as an experiment.",
      },
    ],
    references: [
      { title: "IBM z/OS 3.2 documentation", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
      { title: "IBM Redbooks search: DFSMS", url: "https://www.redbooks.ibm.com/search?query=DFSMS" },
      { title: "IBM DS8000 documentation", url: "https://www.ibm.com/docs/en/ds8000" },
    ],
  },
  {
    slug: "zos-networking",
    title: "z/OS Networking and TCP/IP",
    description: "Learn TCP/IP fundamentals, z/OS Communications Server components, and safe troubleshooting.",
    level: "Intermediate",
    minutes: 35,
    sections: [
      {
        heading: "1. TCP/IP building blocks",
        body: "Applications communicate through protocols and sockets identified by addresses and ports. IP provides network addressing and routing; TCP provides a reliable stream, while UDP supports datagrams. DNS maps names to addresses, but a successful lookup does not prove that an application port is reachable.",
      },
      {
        heading: "2. z/OS Communications Server",
        body: "z/OS Communications Server provides TCP/IP and related networking functions for z/OS. A TCP/IP stack is configured with interfaces, routes, resolver settings, and security policy. The installation can run multiple stacks and specialized components, so identify the relevant stack and system before examining a connection.",
      },
      {
        heading: "3. Client, server, and TLS",
        body: "For a connection, identify the client and server addresses, destination port, protocol, and time of the failure. TLS adds certificate and protocol negotiation to the connection; a network path can be available while TLS or application authentication still fails. Use approved diagnostic tools and protect packet traces and credentials.",
      },
      {
        heading: "4. Read-only troubleshooting sequence",
        body: "Start with the exact error, timestamp, host name, and target service. Check name resolution, route and interface status, listener availability, and relevant logs in that order. Compare working and failing paths only with authorized, non-sensitive data; do not scan networks or change firewall rules outside the approved process.",
      },
      {
        heading: "5. Site-specific controls",
        body: "Firewall rules, AT-TLS policy, certificates, access controls, and network segmentation are centrally managed. A TCP/IP parameter change can affect many applications. Collect evidence and escalate to the network or security owner rather than making unapproved changes on a shared production system.",
      },
    ],
    references: [
      { title: "IBM z/OS Communications Server documentation", url: "https://www.ibm.com/docs/en/zos/3.2.0?topic=zos-communications-server" },
      { title: "RFC Editor: Internet standards and RFCs", url: "https://www.rfc-editor.org/" },
    ],
  },
  {
    slug: "racf-security",
    title: "z/OS Security and RACF Foundations",
    description: "Study authentication, resource profiles, least privilege, auditing, and safe access reviews.",
    level: "Intermediate",
    minutes: 30,
    sections: [
      {
        heading: "1. SAF and security managers",
        body: "The System Authorization Facility (SAF) provides a common interface through which z/OS components request security decisions. RACF is a security manager that can manage user identities, groups, and resource profiles. Other products and site configurations may participate in the authorization flow.",
      },
      {
        heading: "2. Users, groups, and resources",
        body: "Users represent identities and are commonly organized through groups for administration. Resource profiles describe protected data sets, general resources, or other objects. A profile's scope and naming pattern matter: a broad profile can govern more resources than a narrow one.",
      },
      {
        heading: "3. Access decisions and least privilege",
        body: "RACF access levels are evaluated against the applicable profile, identity, group membership, and installation policy. Least privilege means granting only the access needed for an approved role. Do not request elevated access to bypass an error; identify the resource and business justification and follow the access-request process.",
      },
      {
        heading: "4. Auditing and review",
        body: "Auditing records help answer who accessed a resource, when, and under which identity. Reviews should compare current access with job responsibilities and remove obsolete permissions through approved procedures. Protect audit data and treat suspected unauthorized access as an incident.",
      },
      {
        heading: "5. Safe security operations",
        body: "Security administration is privileged work. Verify the target identity and resource, use peer review and change control, and maintain a rollback plan. This module is conceptual: do not experiment with access profiles or authentication settings on a shared or production system.",
      },
    ],
    references: [
      { title: "IBM z/OS 3.2 documentation library", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
      { title: "IBM z/OS 3.2 documentation library", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
    ],
  },
  {
    slug: "uss-basics",
    title: "z/OS UNIX System Services",
    description: "Explore the z/OS UNIX environment, files, permissions, processes, and data set integration.",
    level: "Intermediate",
    minutes: 30,
    sections: [
      {
        heading: "1. A UNIX environment within z/OS",
        body: "z/OS UNIX System Services (USS) provides a UNIX-style environment alongside traditional z/OS interfaces. Users can work with shells, processes, and hierarchical files while still using z/OS services and data sets. USS and traditional workloads can interact, but they do not share identical file and permission semantics.",
      },
      {
        heading: "2. File systems and paths",
        body: "USS files are addressed through paths in a mounted file system, commonly using zFS. The root directory and mount points determine where a path is served. File ownership, mount options, and application expectations should be checked before copying, moving, or changing files.",
      },
      {
        heading: "3. Identity and permissions",
        body: "A process runs with an identity and group context. Read, write, and execute permissions control access to files and directories; directory permissions affect traversal and file creation. Follow the site security model and use the least access needed rather than broadening permissions to make a task work.",
      },
      {
        heading: "4. Processes and shell tools",
        body: "Shell commands can inspect files, start programs, and connect tools into pipelines. A command's return code and standard output are useful diagnostic signals. Before running a command, understand which directory and user it affects and whether it writes, deletes, or changes ownership of data.",
      },
      {
        heading: "5. USS and MVS data sets",
        body: "Many workflows move source, scripts, and configuration between USS files and MVS data sets. Encoding and record-format differences can affect the contents. Use approved transfer and conversion methods, preserve required metadata, and test the resulting data before it is used by a production job.",
      },
    ],
    references: [
      { title: "IBM z/OS UNIX System Services documentation", url: "https://www.ibm.com/docs/en/zos/3.2.0?topic=zos-unix-system-services" },
      { title: "IBM z/OS 3.2 documentation library", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
    ],
  },
  {
    slug: "zos-operations",
    title: "z/OS Operations, SMF, and Performance",
    description: "Use messages and system records to investigate workload, health, and performance issues.",
    level: "Intermediate",
    minutes: 35,
    sections: [
      {
        heading: "1. Start with system messages",
        body: "System and subsystem messages identify events, conditions, and diagnostic context. Capture the message identifier, timestamp, system, job or address space, and surrounding messages. Consult the current product manual because message meaning and recommended action can depend on release and configuration.",
      },
      {
        heading: "2. SMF records",
        body: "System Management Facilities (SMF) records collect configurable information about system and workload activity. Record types and fields depend on the enabled instrumentation and product. Handle SMF data as operational data: follow retention, privacy, access, and export controls.",
      },
      {
        heading: "3. RMF and performance indicators",
        body: "Resource Measurement Facility (RMF) reports and monitors help describe processor, storage, I/O, and workload behavior. A single high utilization value does not establish a performance problem. Compare the time window, workload, service objectives, and baseline before drawing conclusions.",
      },
      {
        heading: "4. Structured incident triage",
        body: "Define the symptom, affected services, start time, scope, and recent changes. Correlate job output, system messages, monitoring data, and application reports. Preserve the relevant time window and avoid collecting unrelated user data or making changes before the incident owner approves them.",
      },
      {
        heading: "5. Change, recovery, and communication",
        body: "Use documented runbooks and change records for operational actions. Confirm impact, approvals, dependencies, and rollback steps before changing shared resources. Communicate evidence and uncertainty clearly; escalate suspected data loss, security incidents, or broad service impact promptly.",
      },
    ],
    references: [
      { title: "IBM z/OS 3.2 documentation library", url: "https://www.ibm.com/docs/en/zos/3.2.0" },
      { title: "IBM z/OS Education modules", url: "https://github.com/IBM/IBM-Z-zOS/tree/main/zOS-Education/zOS-3.2-Education" },
    ],
  },
];
