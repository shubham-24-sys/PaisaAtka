// Relational Supabase store. This module is used only by the trusted Node server.
// The service-role key must never be sent to the browser.
module.exports=(url,key)=>{
 const base=String(url).replace(/\/+$/,"");
 const headers=()=>({apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json"});
 const call=async(path,method="GET",body,prefer,extra={})=>{
  const r=await fetch(base+"/rest/v1/"+path,{method,signal:AbortSignal.timeout(15000),headers:{...headers(),...(prefer?{Prefer:prefer}:{}),...extra},body:body===undefined?undefined:JSON.stringify(body)});
  const t=await r.text();if(!r.ok){const e=new Error("Database request failed ("+r.status+")");e.db=true;e.status=r.status;e.detail=t.slice(0,500);throw e}return t?JSON.parse(t):null;
 };
 const q=encodeURIComponent,eq=(field,value)=>field+"=eq."+q(String(value));
 const rpc=(name,args)=>call("rpc/"+name,"POST",args);
 const storage=async(path,method,body,contentType)=>{
  const r=await fetch(base+"/storage/v1/"+path,{method,signal:AbortSignal.timeout(30000),headers:{apikey:key,Authorization:`Bearer ${key}`,...(contentType?{"Content-Type":contentType}:{}),...(Buffer.isBuffer(body)?{"x-upsert":"false"}:{})},body});
  if(!r.ok){const e=new Error("Private document storage failed ("+r.status+")");e.db=true;e.status=r.status;throw e}return r;
 };
 return{
  check:()=>call("app_users?select=id&limit=1"),
  async findUser(name){const r=await call("app_users?select=id,password_salt,password_hash&"+eq("username",name));return r[0]?{id:r[0].id,s:r[0].password_salt,h:r[0].password_hash}:null},
  async createUser(name,s,h){try{const r=await call("app_users","POST",{username:name,password_salt:s,password_hash:h},"return=representation");return r[0].id}catch(e){if(e.status===409)return null;throw e}},
  createSession:(id,hash,exp)=>rpc("create_session",{p_user:id,p_hash:hash,p_expires:new Date(exp).toISOString()}),
  async session(hash){const r=await call("app_sessions?select=user_id&"+eq("token_hash",hash)+"&expires_at=gt."+q(new Date().toISOString()));return r[0]?.user_id||null},
  deleteSession:hash=>call("app_sessions?"+eq("token_hash",hash),"DELETE"),
  async getCases(id){return(await call("scholarship_cases?select=client_data&"+eq("user_id",id)+"&order=position.asc,created_at.asc")).map(r=>r.client_data)},
  putCases:(id,list)=>rpc("save_cases",{p_user:id,p_cases:list}),
  async deleteAccount(id){const docs=await call("uploaded_documents?select=storage_path&"+eq("user_id",id)+"&deleted_at=is.null");for(const d of docs)await storage("object/paisaatka-private","POST",JSON.stringify({prefixes:[d.storage_path]}),"application/json");return rpc("delete_account",{p_user:id})},
  stats:()=>rpc("admin_stats"),
  async getProfile(id){const r=await call("profiles?select=*&"+eq("id",id));return r[0]||null},
  async updateProfile(id,data,expected){const r=await rpc("update_profile",{p_user:id,p_full_name:data.full_name??null,p_email:data.email??null,p_mobile:data.mobile_number??null,p_language:data.preferred_language||"en",p_expected:expected||null});return r?.id?r:null},
  async listApplications(id){return call("scholarship_applications?select=*&"+eq("user_id",id)+"&order=academic_year.desc,created_at.desc")},
  async getApplication(id,app){const r=await call("scholarship_applications?select=*&"+eq("user_id",id)+"&"+eq("id",app));return r[0]||null},
  async createApplication(id,data){const r=await call("scholarship_applications","POST",{...data,user_id:id},"return=representation");return r[0]},
  async updateApplication(id,app,data,expected){let path="scholarship_applications?"+eq("user_id",id)+"&"+eq("id",app);if(expected)path+="&"+eq("updated_at",expected);const r=await call(path,"PATCH",data,"return=representation");return r[0]||null},
  deleteApplication:(id,app)=>call("scholarship_applications?"+eq("user_id",id)+"&"+eq("id",app),"DELETE"),
  listCases:(id,limit,offset,application)=>{let p="scholarship_cases?select=id,application_id,client_id,position,case_title,problem_category,problem_description,priority,current_status,escalation_level,follow_up_at,client_data,created_at,updated_at,resolved_at&"+eq("user_id",id)+"&order=updated_at.desc&limit="+limit+"&offset="+offset;if(application)p+="&"+eq("application_id",application);return call(p,"GET",undefined,"count=exact")},
  upsertCase:(id,clientId,applicationId,data)=>rpc("upsert_case",{p_user:id,p_client_id:clientId,p_application_id:applicationId||null,p_case:data}),
  async getCase(id,caseId){const r=await call("scholarship_cases?select=*&"+eq("user_id",id)+"&"+eq("id",caseId));return r[0]||null},
  async deleteCase(id,caseId){return call("scholarship_cases?"+eq("user_id",id)+"&"+eq("id",caseId),"DELETE")},
  listActivities:(id,caseId)=>call("case_activities?select=*&"+eq("user_id",id)+"&"+eq("case_id",caseId)+"&order=created_at.desc"),
  listReminders:(id)=>call("reminders?select=*&"+eq("user_id",id)+"&order=reminder_date.asc"),
  async createReminder(id,d){const r=await call("reminders","POST",{...d,user_id:id},"return=representation");return r[0]},
  async updateReminder(id,rid,d,expected){let p="reminders?"+eq("user_id",id)+"&"+eq("id",rid);if(expected)p+="&"+eq("updated_at",expected);const r=await call(p,"PATCH",d,"return=representation");return r[0]||null},
  deleteReminder:(id,rid)=>call("reminders?"+eq("user_id",id)+"&"+eq("id",rid),"DELETE"),
  listDrafts:id=>call("complaint_drafts?select=*&"+eq("user_id",id)+"&order=updated_at.desc"),
  async getDraft(id,did){const r=await call("complaint_drafts?select=*&"+eq("user_id",id)+"&"+eq("id",did));return r[0]||null},
  saveDraft:(id,d)=>rpc("save_complaint_draft",{p_user:id,p_case:d.case_id||null,p_title:d.complaint_title,p_content:d.complaint_content,p_language:d.language}),
  async updateDraft(id,did,d,expected){let p="complaint_drafts?"+eq("user_id",id)+"&"+eq("id",did);if(expected)p+="&"+eq("updated_at",expected);const r=await call(p,"PATCH",d,"return=representation");return r[0]||null},
  deleteDraft:(id,did)=>call("complaint_drafts?"+eq("user_id",id)+"&"+eq("id",did),"DELETE"),
  async uploadDocument(id,caseId,name,type,buffer,mime){const path=id+"/"+require("crypto").randomUUID()+"."+({"image/jpeg":"jpg","image/png":"png","application/pdf":"pdf"}[mime]);await storage("object/paisaatka-private/"+path,"POST",buffer,mime);try{const r=await call("uploaded_documents","POST",{user_id:id,case_id:caseId||null,document_name:name,document_type:type,storage_path:path,file_size:buffer.length,processing_status:"pending"},"return=representation");return r[0]}catch(e){await storage("object/paisaatka-private","POST",JSON.stringify({prefixes:[path]}),"application/json").catch(()=>{});throw e}},
  async listDocuments(id,caseId){let p="uploaded_documents?select=id,case_id,document_name,document_type,file_size,processing_status,created_at&"+eq("user_id",id)+"&deleted_at=is.null&order=created_at.desc";if(caseId)p+="&"+eq("case_id",caseId);return call(p)},
  async deleteDocument(id,did){const r=await call("uploaded_documents?select=id,storage_path&"+eq("user_id",id)+"&"+eq("id",did)+"&deleted_at=is.null");if(!r[0])return false;const stamp=new Date().toISOString();await call("uploaded_documents?"+eq("user_id",id)+"&"+eq("id",did),"PATCH",{deleted_at:stamp},"return=minimal");try{await storage("object/paisaatka-private","POST",JSON.stringify({prefixes:[r[0].storage_path]}),"application/json")}catch(e){await call("uploaded_documents?"+eq("user_id",id)+"&"+eq("id",did),"PATCH",{deleted_at:null},"return=minimal").catch(()=>{});throw e}return true},
  async documentStream(id,did){const r=await call("uploaded_documents?select=storage_path,document_name&"+eq("user_id",id)+"&"+eq("id",did)+"&deleted_at=is.null");if(!r[0])return null;const res=await fetch(base+"/storage/v1/object/authenticated/paisaatka-private/"+r[0].storage_path.split("/").map(encodeURIComponent).join("/"),{headers:{apikey:key,Authorization:`Bearer ${key}`},signal:AbortSignal.timeout(30000)});if(!res.ok){const e=new Error("Document download failed");e.db=true;throw e}const ext=r[0].storage_path.split(".").pop(),type=ext==="pdf"?"application/pdf":ext==="png"?"image/png":"image/jpeg";return{body:Buffer.from(await res.arrayBuffer()),name:r[0].document_name,type}}
 };
};
