# Playwright GUI Tool

ノンプログラマー向けの Playwright 操作用 GUI ツールです。  
コードを書かずに、ブラウザ操作の自動化を行うことを目的としています。

## TL;DR

- ノンプログラマー向け
- Playwright を GUI で操作
- DSL（Markdown）と GUI（Blockly 風）の両対応

## 概要

本ツールは、Playwright を内部的に利用しつつ、  
非エンジニアでも直感的にブラウザ自動操作を作成・実行できることを目指しています。

操作定義は以下の 2 つの方法で行えます。

- **DSL モード**：Markdown で操作手順を記述
- **GUI モード**：Blockly のようなポトペタ式 UI で操作を構築

## 構成

### フロントエンド
- Electron

### バックエンド
- Playwright

## 使用技術

- TypeScript
- zod

## DSL 仕様（例）

Markdown 形式で操作手順を記述します。

```md
## Googleで検索する

- "https://google.com" へアクセスする
- id "search" でテキストボックスをクリック
- "Hello" と入力
```
