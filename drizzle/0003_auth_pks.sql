ALTER TABLE "account"
  ADD CONSTRAINT "account_provider_providerAccountId_pk"
  PRIMARY KEY ("provider", "providerAccountId");
ALTER TABLE "verificationToken"
  ADD CONSTRAINT "verificationToken_identifier_token_pk"
  PRIMARY KEY ("identifier", "token");
