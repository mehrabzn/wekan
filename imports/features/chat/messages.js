// The fork's chat skeleton now points at the wired enterprise module.
// Collections, methods, publications and the /enterprise/chat screen live in
// imports/enterprise. This file stays so the original path still exports the
// live collections.
export { EnterpriseMessages as Messages, EnterpriseConversations as Conversations } from '/imports/enterprise/collections';
