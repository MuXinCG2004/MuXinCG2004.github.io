# Mermaid Preview Test

This is a test for the Blog Mermaid Preview extension.

```mermaid
flowchart LR
    A["词表"] --> B["token IDs"]
    B --> C["Embedding 矩阵 E"]
    C --> D["特征向量"]
```

Double-click the diagram to edit it.

```mermaid
sequenceDiagram
    participant U as User
    participant M as Model
    U->>M: prompt
    M-->>U: tokens
```
