# 用 Python 將不同單位換算成位元組

這是獨立的合成 Python 範例，不是產品功能。`scale(n, unit)` 會回傳位元組數。每 `kB` 是 1000 位元組，每 `KiB` 是 1024 位元組。

```python
def scale(n, unit):
    if type(n) is not int or n < 0:
        raise ValueError
    if unit == "kB":
        return n * 1000
    if unit == "GiB":
        return n * 1073741824
    if unit == "B":
        return n
    if unit == "KiB":
        return n * 1024
    raise ValueError
```

在 Python 3 互動環境貼上函式，輸入空白行結束定義。接著逐一輸入下列呼叫，對照回傳值。

- `scale(2, "B")` 回傳 `2`。
- `scale(2, "KiB")` 回傳 `2048`。
- `scale(2, "kB")` 回傳 `2000`。
- `scale(2, "GiB")` 回傳 `2147483648`。

`n` 必須是非負的 `int`，不能是布林值。單位名稱區分大小寫，僅支援上述四種單位。範例不支援 `MiB`，所以 `scale(2, "MiB")` 會拋出 `ValueError`。
