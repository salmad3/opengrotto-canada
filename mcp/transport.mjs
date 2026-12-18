import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { fileURLToPath } from 'node:url';
export async function withService(clientName,filename,args,work){
  const client=new Client({name:clientName,version:'1.0.0'});
  const transport=new StdioClientTransport({command:process.execPath,args:['--disable-warning=ExperimentalWarning',fileURLToPath(new URL(filename,import.meta.url)),...args],stderr:'inherit'});
  try {await client.connect(transport);return await work(client);} finally {await client.close();}
}
export async function request(client,tool,args){
  const response=await client.callTool({name:tool,arguments:args});
  if(response.isError) throw Error(response.content.find(b=>b.type==='text')?.text||'MCP tool call failed.');
  if(!response.structuredContent)throw Error('Expected structured MCP tool output.');
  return response.structuredContent;
}
export const reply=result=>({structuredContent:result,content:[{type:'text',text:JSON.stringify(result)}]});
