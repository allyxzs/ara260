.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara260 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara260 demo

grafico:
	./bin/ara260 grafico > assets/grafico.svg

serve:
	./bin/ara260 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara260 grafico > /tmp/ara260-grafico-check.svg
	diff assets/grafico.svg /tmp/ara260-grafico-check.svg
	./bin/ara260 demo > /dev/null
	./bin/ara260 planejar exemplo/banda.json > /dev/null

clean:
	rm -rf node_modules dist
