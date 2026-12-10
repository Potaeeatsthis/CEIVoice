import ast
import ssl
from pathlib import Path

import pika


def load_parameter_helper():
    path = Path(__file__).with_name("main.py")
    tree = ast.parse(path.read_text())
    helper = next(
        node
        for node in tree.body
        if isinstance(node, ast.FunctionDef) and node.name == "build_rabbitmq_parameters"
    )
    namespace = {"pika": pika}
    module = ast.Module(body=[helper], type_ignores=[])
    exec(compile(module, str(path), "exec"), namespace)
    return namespace["build_rabbitmq_parameters"]


def main():
    build_rabbitmq_parameters = load_parameter_helper()

    url_parameters = build_rabbitmq_parameters(
        "amqps://user:p%40ss@broker.example.com:5671/vh%2Fprod",
        "ignored",
        5672,
        "ignored",
        "ignored",
    )
    assert url_parameters.ssl_options is not None
    assert url_parameters.ssl_options.context.verify_mode == ssl.CERT_REQUIRED
    assert url_parameters.host == "broker.example.com"
    assert url_parameters.port == 5671
    assert url_parameters.virtual_host == "vh/prod"
    assert url_parameters.credentials.username == "user"
    assert url_parameters.credentials.password == "p@ss"
    assert url_parameters.heartbeat == 600

    explicit_heartbeat = build_rabbitmq_parameters(
        "amqps://user:secret@broker.example.com:5671?heartbeat=30",
        "ignored",
        5672,
        "ignored",
        "ignored",
    )
    assert explicit_heartbeat.heartbeat == 30

    legacy_parameters = build_rabbitmq_parameters(
        None,
        "rabbitmq",
        5672,
        "admin",
        "admin",
    )
    assert legacy_parameters.host == "rabbitmq"
    assert legacy_parameters.port == 5672
    assert legacy_parameters.credentials.username == "admin"
    assert legacy_parameters.credentials.password == "admin"
    assert legacy_parameters.heartbeat == 600

    print("rabbitmq parameter checks ok")


if __name__ == "__main__":
    main()
