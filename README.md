# AICredits for n8n

Use AICredits, an OpenAI-compatible LLM gateway with an INR wallet, in n8n workflows.

## Install

On self-hosted n8n, open **Settings → Community Nodes → Install** and enter `n8n-nodes-aicredits`. On n8n Cloud, search for **AICredits** in the node picker once the package is verified.

## Connect

Create an **AICredits API** credential and paste your AICredits API key. The default **Base URL** is `https://api.aicredits.in/v1`. Keep `/v1` when overriding the URL. Saving the credential checks your wallet balance.

## Examples

| Resource and operation       | Example                                                                                                                                                                                      |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chat → Create Completion** | Pick a chat model. Add a **User** message with `{{ $json.prompt }}` as its content. With **Simplify Output** on, read `$json.text` in the next node. Turn it off to get the full completion. |
| **Embedding → Create**       | Pick an embedding model and enter text. For batches, choose **Text Array** and enter a JSON array such as `["first note", "second note"]`. Read the vectors from `$json.data`.               |
| **Account → Get Balance**    | Add an **If** node to branch when `$json.data.credits_inr` falls below your threshold.                                                                                                       |
| **Model → List**             | Read the catalog from `$json.data`. Each entry includes the model ID and its supported endpoints.                                                                                            |

## Use with AI Agent

1. Attach n8n's built-in **OpenAI Chat Model** to the **Chat Model** input on **AI Agent**.
2. Create a separate **OpenAI** credential. Paste your AICredits API key and set **Base URL** to `https://api.aicredits.in/v1`.
3. Select a chat model or enter its full model ID from **Model → List** as an expression. Leave **Use Responses API** off to use Chat Completions.

The built-in chat model supplies the LangChain adapter for AI Agent workflows. This package has no external runtime dependencies.

See the [AICredits docs](https://aicredits.in/docs) for API and model details.
