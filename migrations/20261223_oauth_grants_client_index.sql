-- クライアントの削除・再発行のとき、発行済みの認可コードとトークンを clientId で消す。全行スキャンにならないよう索引を足す。
ALTER TABLE `oauthAuthorizationCodes`
  ADD KEY `idx_oauthcodes_clientId` (`clientId`);
ALTER TABLE `oauthAccessTokens`
  ADD KEY `idx_oauthtokens_clientId` (`clientId`);
