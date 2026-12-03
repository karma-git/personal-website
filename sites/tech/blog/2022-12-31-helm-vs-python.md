---
title: Helm vs Python validation
date: 2022-12-31
description: I hate Helm.
slug: helm-vs-python
authors: [a.horbach]
tags: [helm, python, pydantic, pytest, karpenter]
image: https://i.imgur.com/mErPwqL.png
hide_table_of_contents: false

---

# Background

My colleagues and I needed to generate Karpenter **Provisioner** manifests in a loop. The container runtime choice had significant consequences. If we left `provisioner.spec.kubeletConfiguration.containerRuntime` unset in a **Provisioner** paired with an **AWSNodeTemplate**, Karpenter would default to `containerd` ([see the test](https://github.com/aws/karpenter/blob/7241f43569d6878056f3251667b4689684071401/pkg/cloudprovider/launchtemplate_test.go#L894)).

We came up with these requirements:
- If the Provisioner omits the CRI, pick our default, which was dockerd.
- If the Provisioner specifies a CRI, use it.
- Handle the case where the CRI is omitted but `provisioner.spec.kubeletConfiguration` has other settings.

Here's the validation code we ended up with:

## helm

```yaml
  # Kubelet
  # If Provisioner.kubeletConfiguration is not empty
  {{- if .kubeletConfiguration }}
  kubeletConfiguration:
    # If containerRuntime has been configured in Provisioner.kubeletConfiguration
    {{- if hasKey .kubeletConfiguration "containerRuntime" -}}
      {{- toYaml .kubeletConfiguration | nindent 4 }}
    # ElseIf containerRuntime has not been configured in Provisioner.kubeletConfiguration
    {{- else }}
      # Pick default CRI from karpenter.default.kubeletConfiguration and add it to current .kubeletConfiguration
      {{- $CRI := dict "containerRuntime" $.Values.karpenter.default.kubeletConfiguration.containerRuntime -}}
      {{- $kubeletConfiguration := merge $CRI .kubeletConfiguration }}
      {{- toYaml $kubeletConfiguration | nindent 4 }}
    {{- end }}
  # ElseIf Provisioner.kubeletConfiguration is empty
  {{- else }}
  kubeletConfiguration:
      {{- toYaml $.Values.karpenter.default.kubeletConfiguration | nindent 4 }}
  {{- end }}
```

<details>
<summary>Tests</summary>

Test cases:

- 1) The Provisioner omits the CRI
values.yml
```yaml
karpenter:
  payload:
    ahorbach:
      foo: bar
```

result:
```yaml
spec:
  # Kubelet
  # If Provisioner.kubeletConfiguration is not empty
  kubeletConfiguration:
    containerRuntime: dockerd
```
- 2) The Provisioner specifies the CRI

values.yml
```yaml
karpenter:
  payload:
    ahorbach:
      kubeletConfiguration:
        bar: baz
        containerRuntime: rocket
```

result:
```yaml
spec:
  # Kubelet
  # If Provisioner.kubeletConfiguration is not empty
  kubeletConfiguration:
    # If containerRuntime has been configured in Provisioner.kubeletConfiguration
    bar: baz
    containerRuntime: rocket
    # ElseIf containerRuntime has not been configured in Provisioner.kubeletConfiguration
  # ElseIf Provisioner.kubeletConfiguration is empty
```

- 3) The Provisioner omits the CRI but provides other configuration

values.yml
```yaml
  payload:
    ahorbach:
      kubeletConfiguration:
        spam: eggs
```

result:
```yaml
spec:
  # Kubelet
  # If Provisioner.kubeletConfiguration is not empty
  kubeletConfiguration:
    # If containerRuntime has been configured in Provisioner.kubeletConfiguration
      # Pick default CRI from karpenter.default.kubeletConfiguration and add it to current .kubeletConfiguration
    containerRuntime: dockerd
    spam: eggs
```

</details>

## python

```python
from pydantic import BaseModel, validator

DEFAULT_CRI = {"containerRuntime": "dockerd"}

class karpenterPayloadProvisioner(BaseModel):
  name: str
  kubelet_configuration: dict = DEFAULT_CRI

  @validator('kubelet_configuration')
  def kubelet_container_runtime(cls, v):
    cri = v.get("containerRuntime")
    # option two - Mutating
    if cri not in ["dockerd", "containerd"]:
      v.update(DEFAULT_CRI)
    return v
```

<details>
<summary>Tests</summary>

```python
import typing as t

import pytest

from karpenter import karpenterPayloadProvisioner

# without selected CRI in Provisioner
case1 = ("foo", {}, "dockerd")

# with containerd as a CRI for Provisioner

case2 = ("bar", {"kubeReserved": "testMe", "containerRuntime": "containerd"}, "containerd")

# with typo in CRI for Provisioner
case3 = ("baz", {"kubeReserved": "testMe", "containerRuntime": "qwerty"}, "dockerd")

test_cases = [
    case1,
    case2,
    case3,
]

@pytest.mark.parametrize("name, kubelet_configuration, expected_CRI", test_cases)
def test_cri_provisioner(name: str, kubelet_configuration: t.Optional[dict], expected_CRI: str):

    provisioner = karpenterPayloadProvisioner(name=name, kubelet_configuration=kubelet_configuration)
    assert provisioner.kubelet_configuration["containerRuntime"] == expected_CRI

```

```shell
pytest .
=========================================================== test session starts ============================================================
platform darwin -- Python 3.10.0, pytest-6.2.5, py-1.11.0, pluggy-1.0.0
rootdir: /Users/a.horbach/repository-self/python-monorepo/pydantic-karpenter
plugins: django-4.4.0, cov-3.0.0
collected 3 items

test_karpenter.py ...                                                                                                                [100%]

============================================================ 3 passed in 0.08s =============================================================
```

</details>

## Links

- [python code](https://github.com/karma-git/Python-Playground/tree/master/pydantic-karpenter)
- [pydantic](https://github.com/pydantic/pydantic)
- [pytest](https://github.com/pytest-dev/pytest)
- [karpenter](https://github.com/aws/karpenter)
- [pydantic digitalize video](https://www.youtube.com/watch?v=dOO3GmX6ukU)
