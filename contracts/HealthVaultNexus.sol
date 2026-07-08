// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract HealthVaultNexus {
    enum Role {
        None,
        Member,
        Practitioner,
        SystemController
    }

    struct Profile {
        string displayName;
        string specialty;
        string metadataURI;
        bool exists;
    }

    struct HealthArchive {
        uint256 archiveId;
        address member;
        address uploadedBy;
        string cid;
        string title;
        string archiveType;
        uint256 createdAt;
    }

    struct AccessRequest {
        uint256 requestId;
        address practitioner;
        address member;
        string note;
        bool resolved;
        bool approved;
        uint256 createdAt;
    }

    struct AuditEntry {
        uint256 auditId;
        address actor;
        address subject;
        string action;
        uint256 targetId;
        uint256 createdAt;
    }

    address public owner;
    uint256 public nextArchiveId = 1;
    uint256 public nextRequestId = 1;
    uint256 public nextAuditId = 1;

    mapping(address => Role) public roles;
    mapping(address => Profile) public profiles;
    mapping(address => bool) public approvedPractitioners;
    mapping(address => bool) public registeredMembers;
    mapping(address => mapping(address => bool)) public archiveAccess;
    mapping(address => uint256[]) private memberArchiveIds;
    mapping(address => uint256[]) private practitionerArchiveIds;
    mapping(address => uint256[]) private memberRequestIds;
    mapping(address => uint256[]) private practitionerRequestIds;
    mapping(address => uint256[]) private participantAuditIds;
    mapping(uint256 => HealthArchive) public archives;
    mapping(uint256 => AccessRequest) public accessRequests;
    mapping(uint256 => AuditEntry) public auditEntries;
    mapping(address => bool) public knownParticipants;
    address[] private participantIndex;

    event RoleAssigned(address indexed account, Role indexed role, string displayName);
    event PractitionerApprovalUpdated(address indexed practitioner, bool approved);
    event AccessRequested(uint256 indexed requestId, address indexed practitioner, address indexed member, string note);
    event AccessResponded(uint256 indexed requestId, address indexed member, address indexed practitioner, bool approved);
    event AccessRevoked(address indexed member, address indexed practitioner);
    event HealthArchiveAdded(
        uint256 indexed archiveId,
        address indexed member,
        address indexed uploadedBy,
        string cid,
        string title,
        string archiveType
    );
    event AuditLogged(uint256 indexed auditId, address indexed actor, address indexed subject, string action, uint256 targetId);

    modifier onlyOwner() {
        require(msg.sender == owner, "HealthVault: owner only");
        _;
    }

    modifier onlyRole(Role expected) {
        require(roles[msg.sender] == expected, "HealthVault: invalid role");
        _;
    }

    modifier onlyApprovedPractitioner() {
        require(roles[msg.sender] == Role.Practitioner, "HealthVault: practitioner only");
        require(approvedPractitioners[msg.sender], "HealthVault: practitioner pending approval");
        _;
    }

    constructor() {
        owner = msg.sender;
        roles[msg.sender] = Role.SystemController;
        profiles[msg.sender] = Profile("Genesis Controller", "Operations", "ipfs://healthvault-controller", true);
        _trackParticipant(msg.sender);
        emit RoleAssigned(msg.sender, Role.SystemController, "Genesis Controller");
        _logAudit(msg.sender, msg.sender, "SYSTEM_CONTROLLER_BOOTSTRAPPED", 0);
    }

    function onboardMember(string calldata displayName, string calldata metadataURI) external {
        require(roles[msg.sender] == Role.None, "HealthVault: already onboarded");
        roles[msg.sender] = Role.Member;
        profiles[msg.sender] = Profile(displayName, "Member", metadataURI, true);
        registeredMembers[msg.sender] = true;
        _trackParticipant(msg.sender);
        emit RoleAssigned(msg.sender, Role.Member, displayName);
        _logAudit(msg.sender, msg.sender, "MEMBER_ONBOARDED", 0);
    }

    function registerPractitioner(
        string calldata displayName,
        string calldata specialty,
        string calldata metadataURI
    ) external {
        require(roles[msg.sender] == Role.None, "HealthVault: already onboarded");
        roles[msg.sender] = Role.Practitioner;
        profiles[msg.sender] = Profile(displayName, specialty, metadataURI, true);
        approvedPractitioners[msg.sender] = false;
        _trackParticipant(msg.sender);
        emit RoleAssigned(msg.sender, Role.Practitioner, displayName);
        _logAudit(msg.sender, msg.sender, "PRACTITIONER_REGISTERED", 0);
    }

    function assignSystemController(
        address account,
        string calldata displayName,
        string calldata metadataURI
    ) external onlyOwner {
        require(account != address(0), "HealthVault: zero address");
        roles[account] = Role.SystemController;
        profiles[account] = Profile(displayName, "Operations", metadataURI, true);
        _trackParticipant(account);
        emit RoleAssigned(account, Role.SystemController, displayName);
        _logAudit(msg.sender, account, "SYSTEM_CONTROLLER_ASSIGNED", 0);
    }

    function approvePractitioner(address practitioner, bool approved) external onlyRole(Role.SystemController) {
        require(roles[practitioner] == Role.Practitioner, "HealthVault: not practitioner");
        approvedPractitioners[practitioner] = approved;
        emit PractitionerApprovalUpdated(practitioner, approved);
        _logAudit(msg.sender, practitioner, approved ? "PRACTITIONER_APPROVED" : "PRACTITIONER_SUSPENDED", 0);
    }

    function requestAccess(address member, string calldata note) external onlyApprovedPractitioner {
        require(registeredMembers[member], "HealthVault: unknown member");
        uint256 requestId = nextRequestId++;
        accessRequests[requestId] = AccessRequest({
            requestId: requestId,
            practitioner: msg.sender,
            member: member,
            note: note,
            resolved: false,
            approved: false,
            createdAt: block.timestamp
        });
        memberRequestIds[member].push(requestId);
        practitionerRequestIds[msg.sender].push(requestId);
        emit AccessRequested(requestId, msg.sender, member, note);
        _logAudit(msg.sender, member, "ACCESS_REQUESTED", requestId);
    }

    function respondToAccessRequest(uint256 requestId, bool approved) external onlyRole(Role.Member) {
        AccessRequest storage request = accessRequests[requestId];
        require(request.member == msg.sender, "HealthVault: not request owner");
        require(!request.resolved, "HealthVault: request already handled");

        request.resolved = true;
        request.approved = approved;
        if (approved) {
            archiveAccess[msg.sender][request.practitioner] = true;
        }

        emit AccessResponded(requestId, msg.sender, request.practitioner, approved);
        _logAudit(msg.sender, request.practitioner, approved ? "ACCESS_GRANTED" : "ACCESS_DENIED", requestId);
    }

    function revokePractitionerAccess(address practitioner) external onlyRole(Role.Member) {
        require(archiveAccess[msg.sender][practitioner], "HealthVault: access not granted");
        archiveAccess[msg.sender][practitioner] = false;
        emit AccessRevoked(msg.sender, practitioner);
        _logAudit(msg.sender, practitioner, "ACCESS_REVOKED", 0);
    }

    function addHealthArchive(
        address member,
        string calldata cid,
        string calldata title,
        string calldata archiveType
    ) external returns (uint256 archiveId) {
        require(bytes(cid).length > 0, "HealthVault: cid required");
        require(bytes(title).length > 0, "HealthVault: title required");
        require(registeredMembers[member], "HealthVault: unknown member");

        bool memberUploading = msg.sender == member && roles[msg.sender] == Role.Member;
        bool practitionerUploading = roles[msg.sender] == Role.Practitioner &&
            approvedPractitioners[msg.sender] &&
            archiveAccess[member][msg.sender];

        require(memberUploading || practitionerUploading, "HealthVault: uploader not authorized");

        archiveId = nextArchiveId++;
        archives[archiveId] = HealthArchive({
            archiveId: archiveId,
            member: member,
            uploadedBy: msg.sender,
            cid: cid,
            title: title,
            archiveType: archiveType,
            createdAt: block.timestamp
        });

        memberArchiveIds[member].push(archiveId);
        practitionerArchiveIds[msg.sender].push(archiveId);

        emit HealthArchiveAdded(archiveId, member, msg.sender, cid, title, archiveType);
        _logAudit(msg.sender, member, "ARCHIVE_ADDED", archiveId);
    }

    function canAccessMemberArchives(address member, address actor) public view returns (bool) {
        if (actor == member && roles[member] == Role.Member) {
            return true;
        }
        if (roles[actor] == Role.SystemController) {
            return true;
        }
        return archiveAccess[member][actor];
    }

    function getMemberArchives(address member) external view returns (HealthArchive[] memory) {
        require(canAccessMemberArchives(member, msg.sender), "HealthVault: archive access denied");
        uint256[] memory ids = memberArchiveIds[member];
        HealthArchive[] memory results = new HealthArchive[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            results[i] = archives[ids[i]];
        }
        return results;
    }

    function getAccessibleArchivesForPractitioner() external view onlyApprovedPractitioner returns (HealthArchive[] memory) {
        uint256[] memory ids = practitionerArchiveIds[msg.sender];
        HealthArchive[] memory results = new HealthArchive[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            results[i] = archives[ids[i]];
        }
        return results;
    }

    function getAccessRequestsForMember(address member) external view returns (AccessRequest[] memory) {
        require(msg.sender == member || roles[msg.sender] == Role.SystemController, "HealthVault: request access denied");
        uint256[] memory ids = memberRequestIds[member];
        AccessRequest[] memory results = new AccessRequest[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            results[i] = accessRequests[ids[i]];
        }
        return results;
    }

    function getAccessRequestsForPractitioner(address practitioner) external view returns (AccessRequest[] memory) {
        require(msg.sender == practitioner || roles[msg.sender] == Role.SystemController, "HealthVault: request access denied");
        uint256[] memory ids = practitionerRequestIds[practitioner];
        AccessRequest[] memory results = new AccessRequest[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            results[i] = accessRequests[ids[i]];
        }
        return results;
    }

    function getTraceLedger(address participant) external view returns (AuditEntry[] memory) {
        require(msg.sender == participant || roles[msg.sender] == Role.SystemController, "HealthVault: audit access denied");
        uint256[] memory ids = participantAuditIds[participant];
        AuditEntry[] memory results = new AuditEntry[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            results[i] = auditEntries[ids[i]];
        }
        return results;
    }

    function getParticipants() external view onlyRole(Role.SystemController) returns (address[] memory) {
        return participantIndex;
    }

    function getParticipantSnapshot(address participant)
        external
        view
        returns (
            Role role,
            Profile memory profile,
            bool approved,
            uint256 archiveCount,
            uint256 requestCount
        )
    {
        role = roles[participant];
        profile = profiles[participant];
        approved = approvedPractitioners[participant];
        archiveCount = memberArchiveIds[participant].length;
        requestCount = memberRequestIds[participant].length + practitionerRequestIds[participant].length;
    }

    function _trackParticipant(address participant) internal {
        if (!knownParticipants[participant]) {
            knownParticipants[participant] = true;
            participantIndex.push(participant);
        }
    }

    function _logAudit(address actor, address subject, string memory action, uint256 targetId) internal {
        uint256 auditId = nextAuditId++;
        auditEntries[auditId] = AuditEntry({
            auditId: auditId,
            actor: actor,
            subject: subject,
            action: action,
            targetId: targetId,
            createdAt: block.timestamp
        });
        participantAuditIds[actor].push(auditId);
        if (subject != actor) {
            participantAuditIds[subject].push(auditId);
        }
        emit AuditLogged(auditId, actor, subject, action, targetId);
    }
}

