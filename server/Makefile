.PHONY: dev-%
dev-%:
	@./cli/dcp.sh dev $*

.PHONY: build-%
build-%:
	docker build -t phanhotboy/api-tnmeida:$* .

.PHONY: push-%
push-%:
	docker push phanhotboy/api-tnmeida:$*

.PHONY: setup-admin
setup-admin:
	@ts-node -r tsconfig-paths/register ./setup/index.ts
