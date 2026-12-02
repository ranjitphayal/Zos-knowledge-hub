PASSING_SCORE = 80

QuestionData = tuple[str, tuple[str, str, str, str], int, str]

_QUIZ_DATA: dict[str, list[QuestionData]] = {
    "mainframe-foundations": [
        ("What is a common reason organizations use a mainframe?", ("It is designed only for desktop graphics.", "It supports reliable, high-volume enterprise workloads.", "It replaces the need for operational controls.", "It runs only one program at a time."), 1, "Mainframes are designed to run many enterprise workloads reliably and concurrently."),
        ("What does an LPAR provide?", ("A separately managed logical system on a physical machine.", "A COBOL source code library.", "A network port for every job.", "A backup copy of the z/OS catalog."), 0, "An LPAR is a logical partition with allocated system resources."),
        ("Which component accepts and manages z/OS batch job flow?", ("RACF", "ISPF", "JES2", "SMF"), 2, "JES2 manages job input, queues, execution flow, and output."),
        ("Which best describes batch processing?", ("A user interacts with every program instruction.", "A scheduled or submitted workload processes work without continuous user interaction.", "A network protocol encrypts files.", "A partition is created for each data set."), 1, "Batch jobs commonly process scheduled or submitted work with limited interactive involvement."),
        ("What is a sysplex used for?", ("To coordinate multiple z/OS systems.", "To convert every data set into a USS file.", "To replace all subsystem security.", "To store only JES spool."), 0, "A sysplex can coordinate multiple z/OS systems as a larger environment."),
        ("Which is a subsystem example on z/OS?", ("A data set qualifier", "A 3270 keyboard key", "A JES2 instance", "A COBOL level number"), 2, "JES2 is a subsystem that provides job-entry services."),
        ("Why should an operator confirm the target environment before a change?", ("The same command always behaves differently in test.", "Development and production can contain different data and have different impact.", "Production systems cannot use logs.", "LPAR names are generated from job names."), 1, "Confirming system and environment prevents accidental changes to production or the wrong workload."),
        ("What is a z/OS data set?", ("A named collection of records managed by z/OS.", "A TCP/IP routing table.", "A user authentication token.", "A JES2 job class."), 0, "A data set is a named z/OS storage object containing records."),
        ("Which statement about system configuration is safest?", ("Every installation uses identical settings.", "Public examples should be run unchanged in production.", "Local runbooks and release-specific documentation define site procedures.", "Only the application name matters."), 2, "Installations configure systems differently; follow local procedures and current documentation."),
        ("What is a sound first step before changing an unfamiliar system?", ("Inspect the system and gather context using approved read-only methods.", "Delete the relevant data set.", "Restart all subsystems.", "Increase all user privileges."), 0, "Start with authorized, read-only inspection and verify the target and change approval."),
    ],
    "tso-ispf": [
        ("What does TSO provide?", ("Interactive access to z/OS services.", "Batch output routing only.", "A storage-class policy.", "A RACF resource profile."), 0, "TSO provides interactive access to z/OS."),
        ("What is ISPF primarily used for?", ("Defining IP routes.", "Panel-driven interaction with common z/OS tools.", "Changing LPAR hardware.", "Running the system catalog."), 1, "ISPF provides panels and utilities for editing, browsing, and navigating workflows."),
        ("What does a member represent in a PDS or PDSE?", ("A named component within a partitioned data set.", "A storage volume.", "An LPAR.", "A JES2 job class."), 0, "Partitioned data sets contain separately named members."),
        ("Which is an example of a qualified data set name?", ("USERID.JCL.DAILY", "USERID/JCL/DAILY", "JCL:USERID:DAILY", "DAILY@USERID"), 0, "z/OS data set qualifiers are conventionally separated by periods."),
        ("What does a catalog help with?", ("Mapping a data set name to its location.", "Encrypting all terminal traffic.", "Submitting a job to JES2.", "Assigning a user to an LPAR."), 0, "Catalogs help locate data sets by name."),
        ("Which action is best before changing an unfamiliar member?", ("Submit it to see what happens.", "Browse it first and verify the target and authorization.", "Change its record format.", "Copy it to a production library."), 1, "Read-only browsing and target verification reduce accidental changes."),
        ("Why do record format and logical record length matter?", ("They determine how data records are represented and read.", "They select a JES2 class.", "They control RACF group membership.", "They identify a terminal emulator."), 0, "Programs and files must agree on record attributes and layout."),
        ("What is a prudent response if an expected data set is missing?", ("Create a similar name immediately.", "Verify the spelling and catalog context, then follow local procedures.", "Change the user's password.", "Delete the containing volume."), 1, "Check the exact name and catalog before taking action; avoid creating an unintended replacement."),
        ("What is the safer way to inspect job output?", ("Use a read-only browse or approved output viewer.", "Edit the spool data set.", "Re-run the job as another user.", "Change the job's class."), 0, "Use read-only inspection tools and avoid altering output or job state."),
        ("Which statement about 3270 emulator keys is true?", ("All emulators map keys identically.", "Key behavior can vary by emulator and site configuration.", "Keys determine SMS policy.", "The emulator stores all mainframe data locally."), 1, "Terminal emulator key mappings and behavior can vary."),
    ],
    "jcl-fundamentals": [
        ("Which JCL statement identifies a batch job?", ("DD", "JOB", "EXEC", "PROC"), 1, "The JOB statement identifies the job and carries job-level information."),
        ("Which statement selects a program or procedure for a step?", ("DD", "SET", "EXEC", "OUTPUT"), 2, "EXEC specifies the program or procedure to run."),
        ("What is the purpose of a DD statement?", ("Describe data or output used by a step.", "Define a RACF group.", "Start a new LPAR.", "Set the system clock."), 0, "DD statements connect program data definitions to data sets, spool, or temporary work."),
        ("What does DISP describe?", ("The CPU dispatching priority only.", "A data set's status and disposition actions.", "A network destination.", "A COBOL variable type."), 1, "DISP controls how a data set is treated before and after a job step."),
        ("What is a cataloged procedure useful for?", ("Reusing a set of JCL statements.", "Replacing all DD statements.", "Encrypting spool.", "Starting a TCP/IP stack."), 0, "Procedures package reusable JCL and can accept symbolic parameters."),
        ("Where is SYSOUT commonly directed?", ("A system output class or spool.", "A VSAM key.", "An LPAR profile.", "A RACF user ID."), 0, "SYSOUT routes program output to the job entry subsystem's output handling."),
        ("A job ends with a non-zero condition code. What should you do first?", ("Review the job log and identify the step and message.", "Change all DISP values.", "Purge the job output.", "Increase the job's priority."), 0, "Read the messages and locate the failing step before changing the job."),
        ("What can cause a job to fail before the program runs?", ("A JCL conversion or allocation error.", "A correct DD statement.", "A comment line.", "An output class being defined."), 0, "JCL conversion and allocation errors can stop execution before program processing."),
        ("What is the benefit of JCL symbolic parameters?", ("They permit reusable procedures to receive selected values.", "They automatically grant RACF access.", "They remove all job messages.", "They create a new LPAR."), 0, "Symbolic parameters make procedures reusable without editing shared JCL for every job."),
        ("What should be verified before submitting an unfamiliar production job?", ("Only its job name.", "The target environment, data sets, authorization, and change approval.", "That it uses the highest priority.", "That all output is purged."), 1, "Confirm target, inputs, outputs, permissions, and approval before execution."),
    ],
    "jes2-essentials": [
        ("What is JES2's primary role?", ("Accept and manage batch job input, queues, and output.", "Compile COBOL source.", "Define SMS classes.", "Authenticate all network clients."), 0, "JES2 manages the flow of batch work and associated output."),
        ("Which output commonly shows JCL after conversion?", ("JESJCL", "JESMSGLG", "SYSLOG only", "RACF database"), 0, "JESJCL contains the JCL as processed by the job entry subsystem."),
        ("Which output commonly contains system allocation and execution messages?", ("JESYSMSG", "JESJCL", "SYSIN", "SYSPRINT only"), 0, "JESYSMSG carries system messages associated with allocation and execution."),
        ("What does JESMSGLG typically contain?", ("JES and job-related messages.", "Only the COBOL source.", "The RACF database.", "A TCP/IP route table."), 0, "JESMSGLG records job and JES messages."),
        ("What is JES2 spool used for?", ("Temporarily holding job input and output.", "Storing RACF passwords.", "Defining network interfaces.", "Holding COBOL compiler options only."), 0, "Spool is a shared resource for job input and output."),
        ("A job remains queued. What is a reasonable interpretation?", ("It may be waiting for a class, dependency, schedule, or resource.", "It is certainly corrupted.", "Its output has been deleted.", "The program has already completed."), 0, "Queued work can wait for installation policy or available resources."),
        ("Why should spool not be purged without authorization?", ("It can remove another user's or workload's needed output.", "Purging changes COBOL syntax.", "It creates a new catalog.", "It disables all LPARs."), 0, "Spool is shared operational data and may be needed for audit or recovery."),
        ("Which is a safe initial diagnostic approach?", ("Use approved read-only displays and inspect the job messages.", "Cancel every queued job.", "Change the job class.", "Purge all output."), 0, "Read-only displays and job logs provide context without changing shared state."),
        ("What should be distinguished during job diagnosis?", ("JCL errors, program return codes, and abends.", "Data set names and user names only.", "LPARs and terminal keys.", "All jobs and all subsystems are identical."), 0, "Different failure stages require different evidence and owners."),
        ("Which statement about job selection is correct?", ("It can depend on class, priority, resource availability, and site policy.", "It depends only on the source program language.", "It is controlled by data set names.", "It never varies by installation."), 0, "JES2 selection and routing depend on configuration and available resources."),
    ],
    "cobol-on-zos": [
        ("Which division contains executable COBOL procedure logic?", ("Identification Division", "Procedure Division", "Environment Division", "Configuration Division"), 1, "The Procedure Division contains executable statements."),
        ("What does a COBOL PICTURE clause describe?", ("A data item's type and format characteristics.", "A JCL job class.", "A network route.", "A RACF group."), 0, "PICTURE clauses describe the format and characteristics of data items."),
        ("What is a copybook commonly used for?", ("Sharing data definitions or source declarations.", "Scheduling JES2 jobs.", "Assigning SMS classes.", "Mounting a file system."), 0, "Copybooks allow shared record definitions and declarations."),
        ("Why must a record layout match its interface or file?", ("The program expects fields at defined positions and formats.", "JES2 requires identical source names.", "RACF uses the record as a password.", "The compiler ignores field sizes."), 0, "Mismatched layouts can cause incorrect interpretation or data corruption."),
        ("Which describes a typical compile and run flow?", ("Compile, link, then execute with the required data and environment.", "Run, delete the source, then compile.", "Allocate a RACF profile, then run.", "Route output before defining the program."), 0, "A common flow compiles source, links modules, and runs the resulting program."),
        ("What does packed decimal commonly provide?", ("A compact representation for decimal numeric data.", "An IP address format.", "A JES2 message queue.", "A directory permission."), 0, "Packed decimal stores decimal digits compactly for numeric processing."),
        ("What should be reviewed when a copybook changes?", ("Programs and interfaces that consume the shared layout.", "Only the member name.", "The LPAR hardware serial number.", "The terminal key mapping."), 0, "A shared copybook change can affect every dependent program."),
        ("What is a file status useful for?", ("Detecting file operation outcomes and errors.", "Selecting JES2 output class.", "Granting user access.", "Sizing an LPAR."), 0, "File status provides information about file I/O results."),
        ("Which test data is useful?", ("Representative values including boundaries and invalid input.", "Only one typical record.", "Production customer records copied without approval.", "No input data."), 0, "Test boundary and error cases with approved, non-production data."),
        ("Where should compiler and runtime options come from?", ("The installation's build standards and project documentation.", "A guess based on another site.", "The job name alone.", "The current network port."), 0, "Compiler and runtime configuration varies by environment and release."),
    ],
    "storage-dfsms": [
        ("What does a z/OS catalog help determine?", ("The location of a data set by its name.", "The JES2 job priority.", "A user's group membership.", "The IP address of a stack."), 0, "Catalogs map names to data set locations and related information."),
        ("Which is a partitioned data set characteristic?", ("It can contain named members.", "It can contain only one record.", "It is always a tape volume.", "It cannot be cataloged."), 0, "PDS and PDSE organizations hold named members."),
        ("What does a storage class express in SMS?", ("Storage performance and availability requirements.", "COBOL source format.", "A job's output destination.", "A user's password policy."), 0, "Storage class expresses storage service requirements."),
        ("What can a management class control?", ("Lifecycle actions such as migration, backup, or retention.", "Terminal key assignments.", "JCL statement columns.", "TCP packet size only."), 0, "Management class can guide data lifecycle and retention behavior."),
        ("What can a data class describe?", ("Allocation attributes for a data set.", "A user's RACF group.", "A JES2 spool queue.", "A TCP/IP address."), 0, "Data class can supply allocation characteristics."),
        ("Which storage type is often used for direct access?", ("DASD", "SYSOUT", "ISPF", "SMF"), 0, "DASD provides direct-access storage."),
        ("Which statement about VSAM is correct?", ("It supports record organizations such as key-sequenced and entry-sequenced.", "It is a network protocol.", "It is a JES2 output class.", "It is a terminal emulator."), 0, "VSAM provides several record-oriented data set organizations."),
        ("Why should an operator check retention before deleting or migrating data?", ("The data may be subject to business, recovery, or compliance requirements.", "Retention is always set by the job name.", "Deletion changes the LPAR count.", "Migration disables RACF."), 0, "Data owners and policy determine lifecycle requirements."),
        ("If a data set is missing, what is a safe first check?", ("Verify its exact name and catalog context.", "Create a replacement with a similar name.", "Delete its storage class.", "Change the system date."), 0, "Verify spelling and catalog context before any creation or recovery action."),
        ("What should be done before changing production storage policy?", ("Confirm impact, approval, data-owner requirements, and recovery plan.", "Apply a broad class to all data.", "Purge all old backups.", "Change SMS policy to test it."), 0, "Storage policy affects availability and lifecycle, so use approved change control."),
    ],
    "zos-networking": [
        ("Which protocol provides a reliable ordered byte stream?", ("TCP", "UDP", "DNS", "NTP"), 0, "TCP provides a reliable, ordered stream between endpoints."),
        ("What does DNS commonly do?", ("Maps names to network records such as IP addresses.", "Allocates data sets.", "Queues batch jobs.", "Stores COBOL copybooks."), 0, "DNS resolves names to records used by clients and services."),
        ("What does a port number help identify?", ("An application service endpoint on a host.", "A data set member.", "An LPAR's memory size.", "An SMS management class."), 0, "Ports distinguish application services on a host."),
        ("What does TLS add to a network connection?", ("Encryption and peer authentication when correctly configured.", "A JES2 job class.", "Automatic RACF group membership.", "A data set catalog entry."), 0, "TLS can protect traffic and authenticate peers when certificates and policy are correct."),
        ("What should be checked when a name resolves but a service fails?", ("The route, listener, port, TLS, and application logs as appropriate.", "Only the user's ISPF profile.", "The data set's block size.", "JES2 spool capacity."), 0, "Name resolution alone does not prove that the service is reachable or healthy."),
        ("What is a TCP/IP stack in z/OS?", ("A configured networking instance that provides protocol services.", "A set of COBOL source records.", "A storage class.", "A JES2 job queue."), 0, "A z/OS TCP/IP stack provides networking services using its configured interfaces and policy."),
        ("If TLS negotiation fails after a TCP connection, what does that suggest?", ("The network path may work while certificates or TLS policy still fail.", "The JCL job has completed.", "The catalog is corrupt.", "The LPAR has no CPU."), 0, "Transport connectivity and TLS/application negotiation are distinct layers."),
        ("What is the safest troubleshooting starting point?", ("Record the error, timestamp, endpoints, and target service.", "Scan unrelated network ranges.", "Change firewall rules immediately.", "Disable certificate validation."), 0, "Collect precise evidence and follow authorized diagnostic steps."),
        ("Why must packet traces be protected?", ("They can contain sensitive data and identifiers.", "They always contain quiz answers.", "They cannot be stored.", "They replace application logs."), 0, "Trace data can expose sensitive communications and must follow access controls."),
        ("Who should approve a production firewall or stack change?", ("The authorized network/security owner under change control.", "Any user who can open ISPF.", "The application end user alone.", "A random system on the route."), 0, "Shared network changes require authorized ownership and change control."),
    ],
    "racf-security": [
        ("What is SAF's role?", ("Provide a common interface for z/OS security decisions.", "Store all JES2 spool.", "Compile COBOL.", "Allocate SMS volumes."), 0, "SAF provides a common interface through which components request security decisions."),
        ("What does RACF manage?", ("Identities, groups, and resource profiles as a security manager.", "Only TCP/IP routes.", "Only ISPF panels.", "Only batch output."), 0, "RACF manages users, groups, and protected resource profiles."),
        ("What is a resource profile used for?", ("Describe protection and access rules for a resource.", "Define a COBOL paragraph.", "Select a system image.", "Route a packet."), 0, "Resource profiles define protection for resources and determine applicable access."),
        ("What does least privilege mean?", ("Grant only the access needed for an approved role.", "Give every user administrator access.", "Disable auditing.", "Share privileged accounts."), 0, "Least privilege limits access to what a role needs."),
        ("Why does profile scope matter?", ("A broad profile may govern more resources than a narrow one.", "It changes the user's terminal font.", "It controls data set record length.", "It determines TCP reliability."), 0, "Profile naming and scope can affect many resources."),
        ("What should someone do when access is denied?", ("Identify the resource and request the needed access through the approved process.", "Borrow another user's credentials.", "Disable the security manager.", "Set the profile to public."), 0, "Use the access request process; do not bypass authorization."),
        ("What are audit records useful for?", ("Reviewing access activity and supporting investigations.", "Compiling jobs.", "Changing LPAR memory.", "Naming data sets."), 0, "Audit data helps review who accessed resources and when."),
        ("Why should security changes receive peer review?", ("They are privileged and can affect many users or systems.", "RACF does not support groups.", "Peer review changes the password automatically.", "Only auditors can see profiles."), 0, "Security changes can have broad impact and need authorization and review."),
        ("Which is a safer security administration principle?", ("Use approved identities, scoped changes, and a rollback plan.", "Experiment on production profiles.", "Use shared administrator credentials.", "Remove audit settings before testing."), 0, "Scoped, reviewed changes with a rollback plan reduce risk."),
        ("How should audit and identity data be handled?", ("Follow access, retention, privacy, and incident procedures.", "Publish it for convenience.", "Copy it to personal storage.", "Ignore it after each login."), 0, "Audit and identity records are sensitive operational data."),
    ],
    "uss-basics": [
        ("What does USS provide?", ("A UNIX-style environment on z/OS.", "A JES2 spool replacement.", "A COBOL compiler only.", "A network router."), 0, "USS provides UNIX-style interfaces and services alongside z/OS."),
        ("How are USS files commonly addressed?", ("By paths in a mounted hierarchical file system.", "Only by JES2 job IDs.", "By RACF profile names.", "By SMS storage class."), 0, "USS files are located by path through mounted file systems."),
        ("What is zFS commonly used for?", ("A file system for USS.", "A JCL procedure.", "A TCP/IP port.", "A job class."), 0, "zFS is a common file system used by z/OS UNIX."),
        ("What does execute permission on a directory commonly allow?", ("Traversing or searching the directory.", "Changing an LPAR.", "Submitting any job.", "Changing a RACF profile."), 0, "Directory execute/search permission controls traversal."),
        ("What do UID and GID represent in a UNIX permission context?", ("User and group identity numbers.", "JES2 queues.", "Data set block sizes.", "TCP sequence numbers."), 0, "UID and GID associate a process and files with user and group identities."),
        ("What does a shell pipeline do?", ("Connects one command's output to another command's input.", "Creates a new catalog.", "Changes the user's security level.", "Routes JES output."), 0, "Pipelines connect commands for text or data processing."),
        ("Why can transferring data between USS and MVS data sets require care?", ("Encoding and record-format differences can change how contents are interpreted.", "All formats are identical.", "USS files cannot contain text.", "MVS data sets cannot be cataloged."), 0, "Encoding and record structure may differ between file types."),
        ("What should be checked before running a shell command?", ("Current directory, identity, and whether the command changes or deletes data.", "Only the terminal color.", "The job's JES2 class.", "The user's favorite language."), 0, "Understand the command's context and side effects before running it."),
        ("What is a mount point?", ("A directory where a file system is attached to the path hierarchy.", "A COBOL paragraph.", "A JES2 output class.", "An SMS data class."), 0, "A mounted file system is made accessible at a directory in the hierarchy."),
        ("Which permission practice is safest?", ("Grant only the file access required and follow local ownership standards.", "Use world-writable permissions by default.", "Change ownership to a shared administrator.", "Disable all permissions."), 0, "Least privilege and correct ownership reduce accidental exposure or modification."),
    ],
    "zos-operations": [
        ("What can an SMF record contain?", ("Configured information about system and workload activity.", "Only COBOL source code.", "Only network passwords.", "A list of terminal key mappings."), 0, "SMF collects configured operational and workload data."),
        ("What does RMF help administrators understand?", ("Resource and workload performance behavior.", "COBOL syntax.", "Data set naming rules only.", "RACF password values."), 0, "RMF reports and monitors system resource and workload behavior."),
        ("Why should a high utilization value be compared to a baseline?", ("One measurement alone does not establish a service problem.", "Baselines determine user IDs.", "Utilization has no relation to workloads.", "It automatically changes priority."), 0, "Interpretation requires workload, time window, service goals, and historical context."),
        ("What information should be captured for a system message?", ("Message ID, time, system, affected workload, and context.", "Only the user's full name.", "Only the terminal model.", "A guessed root cause."), 0, "Precise message context helps locate the correct documentation and owner."),
        ("Why may SMF record types differ between installations?", ("Instrumentation and configuration determine what is collected.", "All systems use one fixed record layout.", "SMF is a COBOL data division.", "Record types depend on the 3270 keyboard."), 0, "Enabled instrumentation and product configuration affect available records."),
        ("What should be considered when exporting operational records?", ("Privacy, access, retention, and data-handling controls.", "Only the file name.", "Whether the dashboard looks correct.", "The output class alone."), 0, "Operational records can be sensitive and need appropriate controls."),
        ("What is a good incident triage sequence?", ("Define symptom and scope, capture time, correlate evidence, then follow the runbook.", "Restart everything immediately.", "Delete logs to free space.", "Change security rules before gathering facts."), 0, "Structured evidence collection supports safer diagnosis and escalation."),
        ("Why is correlation across logs useful?", ("It can relate symptoms across jobs, subsystems, and time.", "It changes the system automatically.", "It makes all logs identical.", "It replaces authorization."), 0, "Correlating timestamps and affected components helps narrow the cause."),
        ("What belongs in an approved operational change?", ("Impact, authorization, dependencies, and rollback steps.", "A promise that no one will notice.", "Only the command to run.", "Unreviewed production data."), 0, "A change needs impact assessment, approvals, dependencies, and a recovery plan."),
        ("What should happen if evidence suggests a security incident or broad outage?", ("Escalate promptly through the incident process and preserve relevant evidence.", "Experiment on production until it resolves.", "Publish logs publicly.", "Disable audit collection."), 0, "Follow incident response procedures and protect evidence."),
    ],
}


def _presented_options(
    course_slug: str,
    question_number: int,
    options: tuple[str, str, str, str],
    correct_index: int,
) -> tuple[list[str], int]:
    rotation = (sum(ord(character) for character in course_slug) + question_number) % len(options)
    return list(options[rotation:] + options[:rotation]), (correct_index - rotation) % len(options)


def quiz_for_course(course_slug: str) -> list[dict[str, object]]:
    questions = _QUIZ_DATA.get(course_slug)
    if questions is None:
        raise KeyError(course_slug)
    result = []
    for index, (prompt, options, correct_index, _) in enumerate(questions, start=1):
        presented_options, _ = _presented_options(course_slug, index, options, correct_index)
        result.append({
            "id": f"{course_slug}-q{index}",
            "prompt": prompt,
            "options": presented_options,
        })
    return result


def grade_quiz(course_slug: str, answers: dict[str, int]) -> dict[str, object]:
    questions = _QUIZ_DATA.get(course_slug)
    if questions is None:
        raise KeyError(course_slug)

    question_ids = {f"{course_slug}-q{index}" for index in range(1, len(questions) + 1)}
    if set(answers) != question_ids:
        raise ValueError("Answer every quiz question exactly once.")

    correct_count = 0
    feedback = []
    for index, (prompt, options, correct_index, explanation) in enumerate(questions, start=1):
        question_id = f"{course_slug}-q{index}"
        selected_index = answers[question_id]
        if type(selected_index) is not int or not 0 <= selected_index < len(options):
            raise ValueError("Each answer must select a valid option.")
        presented_options, presented_correct_index = _presented_options(
            course_slug, index, options, correct_index
        )
        is_correct = selected_index == presented_correct_index
        correct_count += int(is_correct)
        feedback.append({
            "id": question_id,
            "prompt": prompt,
            "selected_index": selected_index,
            "correct_index": presented_correct_index,
            "correct_answer": presented_options[presented_correct_index],
            "is_correct": is_correct,
            "explanation": explanation,
        })

    score = correct_count * 100 // len(questions)
    return {
        "score": score,
        "passed": score >= PASSING_SCORE,
        "correct_count": correct_count,
        "total": len(questions),
        "feedback": feedback,
    }
