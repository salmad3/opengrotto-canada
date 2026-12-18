import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { makeReceipt } from './records.mjs';
import { reply } from './transport.mjs';
const service=new McpServer({name:'saved-legisinfo-source',version:'1.0.0'});
service.registerTool('get_bill_receipt',{
  description:'Return the derived C-39 fixture, its recomputed digest and the separately recorded upstream export reference. This demonstration source runs locally.',
  inputSchema:z.object({session:z.string().regex(/^\d+-\d+$/),number:z.string().regex(/^[CS]-\d+$/)}),
  annotations:{readOnlyHint:true}
},({session,number})=>reply(makeReceipt(session,number)));
await service.connect(new StdioServerTransport());
