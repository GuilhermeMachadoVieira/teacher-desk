"""Execute com python tests/portal_e2e.py (Playwright e Chromium locais)."""
import json
import os
from pathlib import Path
import socket
import subprocess
import tempfile
from urllib.request import urlopen
from time import monotonic, sleep

from playwright.sync_api import sync_playwright, expect
from classroom_browser import check_classroom

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    origin = f"http://127.0.0.1:{port}"
    state = Path(tmp) / "identity"
    process = subprocess.Popen(["node", "portal.mjs"], cwd=root, env={
        **os.environ, "PORT": str(port), "TEACHERDESK_STATE": str(state)})
    try:
        deadline = monotonic() + 30
        while True:
            try:
                urlopen(origin + "/entrar", timeout=1).close()
                break
            except OSError:
                if process.poll() is not None or monotonic() > deadline:
                    raise
                sleep(.2)
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
            a, b = browser.new_context(), browser.new_context()
            first, second = a.new_page(), b.new_page()
            password = "MinhaSenhaDeTeste123!"
            new_password = "MinhaNovaSenhaDeTeste456!"
            def login(page, secret):
                page.goto(origin + "/entrar")
                page.get_by_label("E-mail").fill("ana@example.test")
                page.get_by_label("Senha", exact=True).fill(secret)
                with page.expect_response(lambda r: r.url.endswith("/sign-in/email")) as response:
                    page.get_by_role("button", name="Entrar").click()
                if response.value.status == 429:
                    sleep(int(response.value.headers.get("retry-after", "11")) + 1)
                    page.get_by_role("button", name="Entrar").click()
            first.goto(origin + "/perfil")
            expect(first).to_have_url(origin + "/entrar")
            for page, name, email in [(first,"Ana","ana@example.test"),(second,"Beto","beto@example.test")]:
                page.goto(origin + "/cadastro")
                page.get_by_label("Nome de exibição").fill(name)
                page.get_by_label("E-mail").fill(email)
                page.get_by_label("Senha").fill(password)
                page.get_by_role("button", name="Criar conta").click()
                expect(page).to_have_url(origin + "/perfil")
                expect(page.get_by_label("Nome de exibição")).to_have_value(name)
            check_classroom(first, browser, origin)
            first.get_by_label("Nome de exibição").fill("Ana Vieira")
            first.get_by_role("button",name="Salvar nome").click()
            expect(first.locator("header")).to_contain_text("Ana Vieira")
            first.reload()
            expect(first.get_by_label("Nome de exibição")).to_have_value("Ana Vieira")
            second.reload()
            expect(second.get_by_label("Nome de exibição")).to_have_value("Beto")
            assert a.request.post(origin+"/api/perfil",data={"id":"other","name":"Intruso"},headers={"Origin":origin}).status == 400
            first.get_by_role("button", name="Sair da conta").click()
            expect(first).to_have_url(origin+"/entrar")
            assert a.request.post(origin+"/api/perfil",data={"name":"Novo"},headers={"Origin":origin}).status == 401
            login(first,"senha-incorreta")
            expect(first.get_by_role("status")).to_contain_text("Não foi possível entrar")
            login(first,password)
            expect(first).to_have_url(origin+"/perfil")
            recovery=browser.new_context().new_page()
            recovery.goto(origin+"/recuperar")
            recovery.get_by_label("E-mail").fill("ana@example.test")
            recovery.get_by_role("button").click()
            expect(recovery.get_by_role("status")).to_contain_text("Se a conta existir")
            link=json.loads(next((state/"mail").glob("*.json")).read_text())["url"]
            recovery.goto(link)
            recovery.get_by_label("Senha").fill(new_password)
            recovery.get_by_role("button").click()
            expect(recovery).to_have_url(origin+"/entrar")
            first.goto(origin+"/perfil")
            expect(first).to_have_url(origin+"/entrar")
            login(first,password)
            expect(first.get_by_role("status")).to_contain_text("Não foi possível entrar")
            login(first,new_password)
            expect(first.get_by_label("Nome de exibição")).to_have_value("Ana Vieira")
            second.reload()
            expect(second.get_by_label("Nome de exibição")).to_have_value("Beto")
            browser.close()
            print("OK: cadastro, login, perfil, isolamento, logout e recuperação.")
    finally:
        process.terminate()
        process.wait(timeout=10)
