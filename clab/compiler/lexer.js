/*
 * C Lab compiler, part 1 of 4: lexer, preprocessor and the standard headers.
 * Source text → preprocessing tokens → macro-expanded C tokens with line numbers.
 * The standard headers are written as real C declarations; their functions are provided by runtime.js.
 */
(function(root){
'use strict';
const CLab=root.CLab=root.CLab||{};
const internal=CLab._=CLab._||{};

/* A compile error. `at` is a token (or anything with line/col/file). */
class CError extends Error{
 constructor(message,at,tip){super(message);this.at=at||null;this.tip=tip||null;}
}
internal.CError=CError;

/* ===================================================================
 * Standard headers
 * =================================================================== */
const SIZE_T='#ifndef __CLAB_SIZE_T\n#define __CLAB_SIZE_T\ntypedef unsigned long size_t;\n#endif\n#ifndef NULL\n#define NULL ((void *)0)\n#endif\n';
const HEADERS={
'stdio.h':SIZE_T+`
#define EOF (-1)
#define BUFSIZ 8192
#define SEEK_SET 0
#define SEEK_CUR 1
#define SEEK_END 2
typedef struct __clab_file FILE;
#define stdin ((FILE *)1)
#define stdout ((FILE *)2)
#define stderr ((FILE *)3)
int printf(const char *format, ...);
int fprintf(FILE *stream, const char *format, ...);
int sprintf(char *str, const char *format, ...);
int snprintf(char *str, size_t size, const char *format, ...);
int scanf(const char *format, ...);
int fscanf(FILE *stream, const char *format, ...);
int sscanf(const char *str, const char *format, ...);
int puts(const char *s);
int putchar(int c);
int fputs(const char *s, FILE *stream);
int fputc(int c, FILE *stream);
int putc(int c, FILE *stream);
int getchar(void);
int fgetc(FILE *stream);
int getc(FILE *stream);
int ungetc(int c, FILE *stream);
char *fgets(char *s, int size, FILE *stream);
FILE *fopen(const char *path, const char *mode);
int fclose(FILE *stream);
int feof(FILE *stream);
int ferror(FILE *stream);
int fflush(FILE *stream);
size_t fread(void *ptr, size_t size, size_t count, FILE *stream);
size_t fwrite(const void *ptr, size_t size, size_t count, FILE *stream);
int fseek(FILE *stream, long offset, int whence);
long ftell(FILE *stream);
void rewind(FILE *stream);
int remove(const char *path);
int rename(const char *from, const char *to);
void perror(const char *message);
`,
'stdlib.h':SIZE_T+`
#define EXIT_SUCCESS 0
#define EXIT_FAILURE 1
#define RAND_MAX 2147483647
void *malloc(size_t size);
void *calloc(size_t count, size_t size);
void *realloc(void *ptr, size_t size);
void free(void *ptr);
void exit(int status);
void abort(void);
int abs(int n);
long labs(long n);
long long llabs(long long n);
int atoi(const char *s);
long atol(const char *s);
long long atoll(const char *s);
double atof(const char *s);
long strtol(const char *s, char **end, int base);
long long strtoll(const char *s, char **end, int base);
unsigned long strtoul(const char *s, char **end, int base);
unsigned long long strtoull(const char *s, char **end, int base);
double strtod(const char *s, char **end);
float strtof(const char *s, char **end);
int rand(void);
void srand(unsigned int seed);
void qsort(void *base, size_t count, size_t size, int (*compare)(const void *, const void *));
void *bsearch(const void *key, const void *base, size_t count, size_t size, int (*compare)(const void *, const void *));
char *getenv(const char *name);
int system(const char *command);
`,
'string.h':SIZE_T+`
size_t strlen(const char *s);
char *strcpy(char *dest, const char *src);
char *strncpy(char *dest, const char *src, size_t n);
char *strcat(char *dest, const char *src);
char *strncat(char *dest, const char *src, size_t n);
int strcmp(const char *a, const char *b);
int strncmp(const char *a, const char *b, size_t n);
char *strchr(const char *s, int c);
char *strrchr(const char *s, int c);
char *strstr(const char *haystack, const char *needle);
char *strdup(const char *s);
char *strndup(const char *s, size_t n);
char *strtok(char *s, const char *delimiters);
size_t strspn(const char *s, const char *accept);
size_t strcspn(const char *s, const char *reject);
char *strpbrk(const char *s, const char *accept);
void *memcpy(void *dest, const void *src, size_t n);
void *memmove(void *dest, const void *src, size_t n);
void *memset(void *s, int c, size_t n);
int memcmp(const void *a, const void *b, size_t n);
void *memchr(const void *s, int c, size_t n);
char *strerror(int code);
`,
'strings.h':SIZE_T+`
int strcasecmp(const char *a, const char *b);
int strncasecmp(const char *a, const char *b, size_t n);
`,
'ctype.h':`
int isalpha(int c);
int isdigit(int c);
int isalnum(int c);
int isspace(int c);
int isupper(int c);
int islower(int c);
int ispunct(int c);
int isxdigit(int c);
int isprint(int c);
int isgraph(int c);
int iscntrl(int c);
int isblank(int c);
int toupper(int c);
int tolower(int c);
`,
'math.h':`
#define M_PI 3.14159265358979323846
#define M_E 2.7182818284590452354
#define M_SQRT2 1.41421356237309504880
#define M_LN2 0.69314718055994530942
#define M_LN10 2.30258509299404568402
#define INFINITY ((float)1e999)
#define NAN ((float)(0.0 / 0.0))
#define HUGE_VAL (1e999)
#define isnan(x) __builtin_isnan(x)
#define isinf(x) __builtin_isinf(x)
#define isfinite(x) __builtin_isfinite(x)
int __builtin_isnan(double x);
int __builtin_isinf(double x);
int __builtin_isfinite(double x);
double sqrt(double x); float sqrtf(float x);
double cbrt(double x);
double pow(double x, double y); float powf(float x, float y);
double fabs(double x); float fabsf(float x);
double floor(double x); float floorf(float x);
double ceil(double x); float ceilf(float x);
double round(double x); float roundf(float x);
long lround(double x);
double trunc(double x);
double fmod(double x, double y);
double sin(double x); double cos(double x); double tan(double x);
double asin(double x); double acos(double x); double atan(double x); double atan2(double y, double x);
double sinh(double x); double cosh(double x); double tanh(double x);
double exp(double x); double exp2(double x);
double log(double x); double log10(double x); double log2(double x);
double hypot(double x, double y);
double fmax(double x, double y); double fmin(double x, double y);
`,
'limits.h':`
#define CHAR_BIT 8
#define SCHAR_MIN (-128)
#define SCHAR_MAX 127
#define UCHAR_MAX 255
#define CHAR_MIN (-128)
#define CHAR_MAX 127
#define SHRT_MIN (-32768)
#define SHRT_MAX 32767
#define USHRT_MAX 65535
#define INT_MIN (-2147483647 - 1)
#define INT_MAX 2147483647
#define UINT_MAX 4294967295U
#define LONG_MIN (-9223372036854775807L - 1)
#define LONG_MAX 9223372036854775807L
#define ULONG_MAX 18446744073709551615UL
#define LLONG_MIN (-9223372036854775807LL - 1)
#define LLONG_MAX 9223372036854775807LL
#define ULLONG_MAX 18446744073709551615ULL
`,
'float.h':`
#define FLT_MAX 3.40282347e+38F
#define FLT_MIN 1.17549435e-38F
#define FLT_EPSILON 1.19209290e-07F
#define FLT_DIG 6
#define DBL_MAX 1.7976931348623157e+308
#define DBL_MIN 2.2250738585072014e-308
#define DBL_EPSILON 2.2204460492503131e-16
#define DBL_DIG 15
`,
'stdbool.h':`
#define __bool_true_false_are_defined 1
`,
'stddef.h':SIZE_T+`
typedef long ptrdiff_t;
#define offsetof(type, member) ((size_t)&(((type *)0)->member))
`,
'stdint.h':SIZE_T+`
typedef signed char int8_t;
typedef short int16_t;
typedef int int32_t;
typedef long int64_t;
typedef unsigned char uint8_t;
typedef unsigned short uint16_t;
typedef unsigned int uint32_t;
typedef unsigned long uint64_t;
typedef long intptr_t;
typedef unsigned long uintptr_t;
typedef long intmax_t;
typedef unsigned long uintmax_t;
#define INT8_MIN (-128)
#define INT8_MAX 127
#define UINT8_MAX 255
#define INT16_MIN (-32768)
#define INT16_MAX 32767
#define UINT16_MAX 65535
#define INT32_MIN (-2147483647 - 1)
#define INT32_MAX 2147483647
#define UINT32_MAX 4294967295U
#define INT64_MIN (-9223372036854775807L - 1)
#define INT64_MAX 9223372036854775807L
#define UINT64_MAX 18446744073709551615UL
#define SIZE_MAX 18446744073709551615UL
`,
'inttypes.h':`
#include <stdint.h>
#define PRId8 "d"
#define PRId16 "d"
#define PRId32 "d"
#define PRId64 "ld"
#define PRIu8 "u"
#define PRIu16 "u"
#define PRIu32 "u"
#define PRIu64 "lu"
#define PRIx32 "x"
#define PRIx64 "lx"
#define SCNd32 "d"
#define SCNd64 "ld"
`,
'time.h':SIZE_T+`
typedef long time_t;
typedef long clock_t;
#define CLOCKS_PER_SEC 1000000L
time_t time(time_t *t);
clock_t clock(void);
double difftime(time_t end, time_t start);
`,
'assert.h':`
#ifdef NDEBUG
#define assert(condition) ((void)0)
#else
#define assert(condition) ((condition) ? (void)0 : __assert_fail(#condition, __LINE__))
#endif
void __assert_fail(const char *condition, int line);
`,
'iso646.h':`
#define and &&
#define or ||
#define not !
#define and_eq &=
#define or_eq |=
#define xor ^
#define xor_eq ^=
#define bitand &
#define bitor |
#define compl ~
#define not_eq !=
`
};
internal.HEADERS=HEADERS;

/* Advice for #include lines that can't work here. */
const MISSING_HEADER_TIPS={
 'iostream':'<iostream> is C++, not C. In C, use <stdio.h> and printf.',
 'bits/stdc++.h':'That header is C++ (and specific to one compiler). In C, include the headers you need, such as <stdio.h>.',
 'conio.h':'<conio.h> is an old Windows-only header, not standard C. Use getchar() from <stdio.h> instead of getch().',
 'windows.h':'<windows.h> is Windows-only. C Lab runs standard C.',
 'unistd.h':'<unistd.h> is part of POSIX (Linux and macOS), not standard C, so it isn’t available here.',
 'malloc.h':'Use <stdlib.h> for malloc, calloc, realloc and free.',
 'stdarg.h':'Functions with a variable number of arguments (…) can’t be written in C Lab yet.',
 'errno.h':'errno isn’t available in C Lab. Check the return values of functions instead.',
 'string':'<string> is C++. In C, use <string.h> for string functions.',
 'cstdio':'<cstdio> is C++. In C, write #include <stdio.h>.',
 'cmath':'<cmath> is C++. In C, write #include <math.h>.',
 'cstdlib':'<cstdlib> is C++. In C, write #include <stdlib.h>.',
 'cstring':'<cstring> is C++. In C, write #include <string.h>.'
};

/* ===================================================================
 * Lexer: source text → preprocessing tokens
 * =================================================================== */
const PUNCTUATORS=['...','<<=','>>=','->','++','--','<<','>>','<=','>=','==','!=','&&','||','*=','/=','%=','+=','-=','&=','^=','|=','##','[',']','(',')','{','}','.','&','*','+','-','~','!','/','%','<','>','^','|','?',':',';','=',',','#'];
const isIdStart=c=>(c>='a'&&c<='z')||(c>='A'&&c<='Z')||c==='_';
const isIdChar=c=>isIdStart(c)||(c>='0'&&c<='9');
const isDigit=c=>c>='0'&&c<='9';

function lex(source,file){
 const tokens=[],n=source.length;
 let i=0,line=1,lineStart=0,space=false,lineBegin=true;
 const where=(l,c)=>({line:l,col:c,file});
 while(i<n){
  const c=source[i];
  if(c==='\n'){i++;line++;lineStart=i;lineBegin=true;space=false;continue;}
  if(c===' '||c==='\t'||c==='\r'||c==='\f'||c==='\v'){i++;space=true;continue;}
  if(c==='\\'&&(source[i+1]==='\n'||(source[i+1]==='\r'&&source[i+2]==='\n'))){i+=source[i+1]==='\n'?2:3;line++;lineStart=i;continue;}
  if(c==='/'&&source[i+1]==='/'){while(i<n&&source[i]!=='\n')i++;space=true;continue;}
  if(c==='/'&&source[i+1]==='*'){
   const end=source.indexOf('*/',i+2);
   if(end<0)throw new CError('This /* comment is never closed.',where(line,i-lineStart+1),'Close the comment with */.');
   for(let j=i;j<end;j++)if(source[j]==='\n'){line++;lineStart=j+1;}
   i=end+2;space=true;continue;
  }
  const token={k:'',v:'',line,col:i-lineStart+1,file,ws:space,bol:lineBegin,hide:null};
  space=false;lineBegin=false;
  if(isIdStart(c)){
   let j=i+1;while(j<n&&isIdChar(source[j]))j++;
   const word=source.slice(i,j);
   if((source[j]==='"'||source[j]==='\'')&&(word==='u8')){i=j;token.prefix=word;}
   else if((source[j]==='"'||source[j]==='\'')&&(word==='L'||word==='u'||word==='U'))throw new CError('Wide and Unicode character literals ('+word+source[j]+'…) aren’t supported in C Lab.',token,'Use a normal string in double quotes. C Lab strings are UTF-8, so they can hold any character.');
   else{token.k='id';token.v=word;i=j;tokens.push(token);continue;}
  }
  const d=source[i];
  if(isDigit(d)||(d==='.'&&isDigit(source[i+1]))){
   let j=i+1;
   while(j<n){
    const e=source[j];
    if((e==='+'||e==='-')&&/[eEpP]/.test(source[j-1])&&!/^0[xX][0-9a-fA-F]*[eE]$/.test(source.slice(i,j))){j++;continue;}
    if(isIdChar(e)||e==='.'){j++;continue;}
    if(e==='\''&&isIdChar(source[j+1]||'')&&isDigit(source[j-1])){j++;continue;}
    break;
   }
   token.k='num';token.v=source.slice(i,j).replace(/'/g,'');i=j;tokens.push(token);continue;
  }
  if(d==='"'||d==='\''){
   let j=i+1;
   while(j<n&&source[j]!==d){
    if(source[j]==='\n')break;
    if(source[j]==='\\')j++;
    j++;
   }
   if(j>=n||source[j]!==d){
    throw new CError(d==='"'?'This string is missing its closing double quote ".':'This character is missing its closing single quote \'.',token,d==='"'?'A string must start and end with " on the same line. To put a line break inside a string, write \\n.':'Characters go in single quotes, like \'a\'. Text goes in double quotes, like "hello".');
   }
   token.k=d==='"'?'str':'chr';token.v=source.slice(i,j+1);i=j+1;tokens.push(token);continue;
  }
  let punct=null;
  for(const p of PUNCTUATORS)if(source.startsWith(p,i)){punct=p;break;}
  if(!punct){
   const bad=String.fromCodePoint(source.codePointAt(i));
   let tip=null;
   if('“”„'.includes(bad))tip='That’s a curly quote, which word processors and some websites insert. Use a straight double quote " instead.';
   else if('‘’'.includes(bad))tip='That’s a curly quote. Use a straight single quote \' instead.';
   else if(bad==='–'||bad==='—')tip='That’s a dash, not a minus sign. Use the - key.';
   else if(bad==='×')tip='Use * to multiply in C.';
   else if(bad==='÷')tip='Use / to divide in C.';
   else if(bad==='$'||bad==='@'||bad==='`')tip='C doesn’t use the '+bad+' character in code. It can only appear inside strings and comments.';
   throw new CError('Unexpected character '+bad+' in the code.',token,tip);
  }
  token.k='punct';token.v=punct;i+=punct.length;tokens.push(token);
 }
 tokens.push({k:'eof',v:'',line,col:i-lineStart+1,file,ws:false,bol:true,hide:null});
 return tokens;
}
internal.lex=lex;

/* ===================================================================
 * Preprocessor
 * =================================================================== */
const isPunct=(t,v)=>t&&t.k==='punct'&&t.v===v;

class Preprocessor{
 constructor(compiler){
  this.compiler=compiler;
  this.macros=new Map();
  this.included=new Set();
  this.depth=0;
  const builtin=(name,make)=>this.macros.set(name,{name,params:null,body:[],builtin:make});
  builtin('__LINE__',at=>({k:'num',v:String(at.line)}));
  builtin('__FILE__',at=>({k:'str',v:'"'+(at.file==='tests'?'tests.c':'main.c')+'"'}));
  builtin('__func__',at=>({k:'id',v:'__func__'}));
  builtin('__STDC__',()=>({k:'num',v:'1'}));
  builtin('__STDC_VERSION__',()=>({k:'num',v:'201710L'}));
  builtin('__DATE__',()=>({k:'str',v:'"Jan  1 2025"'}));
  builtin('__TIME__',()=>({k:'str',v:'"12:00:00"'}));
  this.macros.set('__CLAB__',{name:'__CLAB__',params:null,body:[{k:'num',v:'1'}]});
 }
 /* Preprocesses one file's tokens and returns the expanded tokens (without the final eof). */
 file(tokens){
  const out=[],conditions=[];
  const active=()=>!conditions.length||conditions[conditions.length-1].active;
  let i=0;
  while(tokens[i].k!=='eof'){
   const t=tokens[i];
   if(isPunct(t,'#')&&t.bol){
    let j=i+1;const line=[];
    while(tokens[j].k!=='eof'&&!tokens[j].bol)line.push(tokens[j++]);
    i=j;
    this.directive(t,line,conditions,active(),out);
    continue;
   }
   if(!active()){i++;continue;}
   let j=i;const segment=[];
   while(tokens[j].k!=='eof'&&!(isPunct(tokens[j],'#')&&tokens[j].bol))segment.push(tokens[j++]);
   i=j;
   for(const x of this.expand(segment))out.push(x);
  }
  if(conditions.length)throw new CError('This #'+conditions[conditions.length-1].name+' has no matching #endif.',conditions[conditions.length-1].at,'Every #if, #ifdef and #ifndef needs an #endif.');
  return out;
 }
 directive(hash,line,conditions,active,out){
  if(!line.length)return;
  const nameToken=line[0],name=nameToken.v,rest=line.slice(1);
  const top=conditions[conditions.length-1];
  switch(name){
   case 'ifdef':case 'ifndef':{
    if(!active){conditions.push({name,at:hash,active:false,taken:true,parentActive:false});return;}
    if(!rest[0]||rest[0].k!=='id')throw new CError('#'+name+' needs a macro name after it.',hash);
    const defined=this.macros.has(rest[0].v);
    const value=name==='ifdef'?defined:!defined;
    conditions.push({name,at:hash,active:value,taken:value,parentActive:true});
    return;
   }
   case 'if':{
    if(!active){conditions.push({name,at:hash,active:false,taken:true,parentActive:false});return;}
    const value=this.evaluate(rest,hash);
    conditions.push({name,at:hash,active:value,taken:value,parentActive:true});
    return;
   }
   case 'elif':{
    if(!top)throw new CError('#elif without a matching #if.',hash);
    if(top.sawElse)throw new CError('#elif can’t come after #else.',hash);
    if(!top.parentActive)return;
    if(top.taken){top.active=false;return;}
    const value=this.evaluate(rest,hash);top.active=value;top.taken=value;
    return;
   }
   case 'else':
    if(!top)throw new CError('#else without a matching #if.',hash);
    if(top.sawElse)throw new CError('There are two #else lines for the same #if.',hash);
    top.sawElse=true;
    if(!top.parentActive)return;
    top.active=!top.taken;top.taken=true;
    return;
   case 'endif':
    if(!top)throw new CError('#endif without a matching #if.',hash);
    conditions.pop();
    return;
  }
  if(!active)return;
  switch(name){
   case 'define':this.define(rest,hash);return;
   case 'undef':if(rest[0])this.macros.delete(rest[0].v);return;
   case 'include':this.include(hash,rest,out);return;
   case 'error':throw new CError('#error '+rest.map(t=>t.v).join(' '),hash);
   case 'warning':this.compiler.warn('#warning '+rest.map(t=>t.v).join(' '),hash);return;
   case 'pragma':case 'line':case 'ident':return;
  }
  if(nameToken.k==='num')return; // "# 12 file" line markers
  throw new CError('Unknown preprocessor directive #'+name+'.',hash,'The directives are #include, #define, #undef, #if, #ifdef, #ifndef, #elif, #else, #endif and #pragma.');
 }
 define(rest,hash){
  const nameToken=rest[0];
  if(!nameToken||nameToken.k!=='id')throw new CError('#define needs a name, eg #define SIZE 10',hash);
  let params=null,variadic=false,body;
  if(isPunct(rest[1],'(')&&!rest[1].ws){
   params=[];let j=2;
   if(!isPunct(rest[j],')')){
    for(;;){
     const p=rest[j];
     if(isPunct(p,'...')){variadic=true;params.push('__VA_ARGS__');j++;}
     else if(p&&p.k==='id'){params.push(p.v);j++;if(isPunct(rest[j],'...')){variadic=true;j++;}}
     else throw new CError('Expected a parameter name in the macro’s parameter list.',p||nameToken);
     if(isPunct(rest[j],',')){j++;continue;}
     if(isPunct(rest[j],')'))break;
     throw new CError('Expected , or ) in the macro’s parameter list.',rest[j]||nameToken);
    }
   }
   body=rest.slice(j+1);
  }else body=rest.slice(1);
  if(body.length&&isPunct(body[body.length-1],';')&&!params)this.compiler.warn('This #define ends with a semicolon, so every use of '+nameToken.v+' will include the ; too.',body[body.length-1],'#define is a text substitution, not a statement, so it doesn’t normally end with ;');
  this.macros.set(nameToken.v,{name:nameToken.v,params,variadic,body,at:nameToken});
 }
 include(hash,rest,out){
  let name=null;
  if(rest[0]&&rest[0].k==='str'){
   name=rest[0].v.slice(1,-1);
   if(!HEADERS[name])throw new CError('C Lab has just one file, so there’s no "'+name+'" to include.',hash,'Put all your code in this file. Use #include <...> for the standard headers, such as <stdio.h>.');
  }else if(isPunct(rest[0],'<')){
   const end=rest.findIndex(t=>isPunct(t,'>'));
   if(end<0)throw new CError('This #include is missing its closing >.',hash);
   name=rest.slice(1,end).map(t=>t.v).join('');
  }else throw new CError('#include needs a header name, eg #include <stdio.h>',hash);
  if(!HEADERS[name]){
   const available=Object.keys(HEADERS).filter(h=>h!=='iso646.h').map(h=>'<'+h+'>').join(', ');
   throw new CError('C Lab doesn’t have the header <'+name+'>.',hash,(MISSING_HEADER_TIPS[name]?MISSING_HEADER_TIPS[name]+' ':'')+'The headers available are '+available+'.');
  }
  this.compiler.headers.add(name);
  if(this.included.has(name))return;
  this.included.add(name);
  for(const t of this.file(lex(HEADERS[name],'<'+name+'>')))out.push(t);
 }
 /* Evaluates an #if expression. */
 evaluate(tokens,at){
  const replaced=[];
  for(let j=0;j<tokens.length;j++){
   const t=tokens[j];
   if(t.k==='id'&&t.v==='defined'){
    let nameToken;
    if(isPunct(tokens[j+1],'(')){nameToken=tokens[j+2];if(!isPunct(tokens[j+3],')'))throw new CError('Expected ) after defined(NAME.',t);j+=3;}
    else{nameToken=tokens[j+1];j+=1;}
    if(!nameToken||nameToken.k!=='id')throw new CError('defined needs a macro name.',t);
    replaced.push({...t,k:'num',v:this.macros.has(nameToken.v)?'1':'0'});
    continue;
   }
   replaced.push(t);
  }
  const list=this.expand(replaced);
  let p=0;
  const peek=()=>list[p],nextTok=()=>list[p++];
  const fail=()=>{throw new CError('This #if condition isn’t a valid constant expression.',at);};
  const primary=()=>{
   const t=nextTok();if(!t)fail();
   if(t.k==='num'){const m=/^(0[xX][0-9a-fA-F]+|0[bB][01]+|0[0-7]*|[1-9][0-9]*)[uUlL]*$/.exec(t.v);if(!m)fail();const s=m[1];return /^0[0-7]+$/.test(s)?BigInt('0o'+s.slice(1)):BigInt(s);}
   if(t.k==='chr')return BigInt(charValue(t));
   if(t.k==='id')return 0n;
   if(isPunct(t,'(')){const v=ternary();if(!isPunct(nextTok(),')'))fail();return v;}
   if(isPunct(t,'-'))return -unary(true);
   if(isPunct(t,'+'))return unary(true);
   if(isPunct(t,'!'))return unary(true)?0n:1n;
   if(isPunct(t,'~'))return ~unary(true);
   fail();
  };
  const unary=(already)=>primary();
  const LEVELS=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];
  const binary=level=>{
   if(level>=LEVELS.length)return primary();
   let left=binary(level+1);
   while(peek()&&peek().k==='punct'&&LEVELS[level].includes(peek().v)){
    const op=nextTok().v,right=binary(level+1);
    switch(op){
     case '||':left=(left||right)?1n:0n;break;case '&&':left=(left&&right)?1n:0n;break;
     case '|':left|=right;break;case '^':left^=right;break;case '&':left&=right;break;
     case '==':left=left===right?1n:0n;break;case '!=':left=left!==right?1n:0n;break;
     case '<':left=left<right?1n:0n;break;case '>':left=left>right?1n:0n;break;
     case '<=':left=left<=right?1n:0n;break;case '>=':left=left>=right?1n:0n;break;
     case '<<':left<<=right;break;case '>>':left>>=right;break;
     case '+':left+=right;break;case '-':left-=right;break;case '*':left*=right;break;
     case '/':if(!right)throw new CError('Division by zero in #if.',at);left/=right;break;
     case '%':if(!right)throw new CError('Division by zero in #if.',at);left%=right;break;
    }
   }
   return left;
  };
  const ternary=()=>{
   const c=binary(0);
   if(isPunct(peek(),'?')){nextTok();const a=ternary();if(!isPunct(nextTok(),':'))fail();const b=ternary();return c?a:b;}
   return c;
  };
  if(!list.length)throw new CError('#if needs a condition.',at);
  const value=ternary();
  if(p<list.length)fail();
  return value!==0n;
 }
 /* Macro expansion with hide sets, so recursive macros stop. */
 expand(input){
  const out=[];let p=0;
  while(p<input.length){
   const t=input[p];
   if(t.k!=='id'){out.push(t);p++;continue;}
   const macro=this.macros.get(t.v);
   if(!macro||(t.hide&&t.hide.has(t.v))){out.push(t);p++;continue;}
   if(macro.builtin){const made=macro.builtin(t);out.push({...t,...made,hide:null});p++;continue;}
   if(++this.depth>20000)throw new CError('Macro expansion went on too long. Is a macro defined in terms of itself?',t);
   if(!macro.params){
    const hide=addHide(t.hide,t.v);
    const body=macro.body.map((b,i)=>copyToken(b,t,hide,i===0?t.ws:b.ws));
    input=this.paste(body,t).concat(input.slice(p+1));p=0;continue;
   }
   if(!isPunct(input[p+1],'(')){out.push(t);p++;continue;}
   const args=[];let current=[],depth=0,q=p+2,close=null;
   for(;q<input.length;q++){
    const a=input[q];
    if(isPunct(a,'('))depth++;
    else if(isPunct(a,')')){if(!depth){close=a;break;}depth--;}
    else if(isPunct(a,',')&&!depth&&!(macro.variadic&&args.length>=macro.params.length-1)){args.push(current);current=[];continue;}
    current.push(a);
   }
   if(!close)throw new CError('The call to macro '+t.v+' is missing its closing ).',t);
   args.push(current);
   if(macro.params.length===0&&args.length===1&&!args[0].length)args.length=0;
   if(macro.variadic&&args.length===macro.params.length-1)args.push([]);
   if(args.length!==macro.params.length)throw new CError('Macro '+t.v+' takes '+macro.params.length+' argument'+(macro.params.length===1?'':'s')+', but '+args.length+' '+(args.length===1?'was':'were')+' given.',t);
   const hide=addHide(intersectHide(t.hide,close.hide),t.v);
   const body=this.substitute(macro,args,t,hide);
   input=body.concat(input.slice(q+1));p=0;
  }
  return out;
 }
 substitute(macro,args,at,hide){
  const result=[],body=macro.body;
  const paramIndex=tok=>tok&&tok.k==='id'?macro.params.indexOf(tok.v):-1;
  for(let i=0;i<body.length;i++){
   const b=body[i];
   if(isPunct(b,'#')&&paramIndex(body[i+1])>=0){
    const arg=args[paramIndex(body[i+1])];
    result.push({k:'str',v:stringify(arg),line:at.line,col:at.col,file:at.file,ws:b.ws,hide});
    i++;continue;
   }
   const index=paramIndex(b);
   if(index>=0){
    const nearPaste=isPunct(body[i-1],'##')||isPunct(body[i+1],'##');
    const arg=args[index];
    const tokens=nearPaste?arg:this.expand(arg.map(x=>({...x})));
    if(nearPaste&&!tokens.length)result.push({k:'placeholder',v:'',line:at.line,col:at.col,file:at.file});
    tokens.forEach((x,j)=>result.push(copyToken(x,at,unionHide(x.hide,hide),j===0?b.ws:x.ws)));
    continue;
   }
   const copy=copyToken(b,at,hide,b.ws);
   if(isPunct(b,'##'))copy.paste=true;
   result.push(copy);
  }
  return this.paste(result,at).filter(x=>x.k!=='placeholder');
 }
 paste(list,at){
  if(!list.some(x=>x.paste))return list;
  const out=[];
  for(let i=0;i<list.length;i++){
   const x=list[i];
   if(x.paste&&out.length&&i+1<list.length){
    const left=out.pop(),right=list[++i];
    if(left.k==='placeholder'){out.push(right);continue;}
    if(right.k==='placeholder'){out.push(left);continue;}
    const made=lex(left.v+right.v,at.file);
    if(made.length!==2)throw new CError('Pasting '+left.v+' and '+right.v+' with ## doesn’t make a single token.',at);
    out.push({...made[0],line:at.line,col:at.col,file:at.file,ws:left.ws,bol:false,hide:left.hide});
    continue;
   }
   out.push(x);
  }
  return out;
 }
}
function copyToken(token,at,hide,ws){return {k:token.k,v:token.v,line:at.line,col:at.col,file:at.file,ws:!!ws,bol:false,hide,prefix:token.prefix};}
function addHide(set,name){const s=new Set(set||[]);s.add(name);return s;}
function unionHide(a,b){if(!a)return b;const s=new Set(a);for(const x of b||[])s.add(x);return s;}
function intersectHide(a,b){if(!a||!b)return null;const s=new Set();for(const x of a)if(b.has(x))s.add(x);return s;}
function stringify(tokens){
 let text='';
 tokens.forEach((t,i)=>{
  if(i>0&&t.ws)text+=' ';
  text+=t.k==='str'||t.k==='chr'?t.v.replace(/[\\"]/g,c=>'\\'+c):t.v;
 });
 return '"'+text+'"';
}
internal.Preprocessor=Preprocessor;

/* ===================================================================
 * Literals
 * =================================================================== */
/* Decodes the escapes in a quoted literal's body into code points (for strings) or bytes. */
function decodeEscapes(body,at){
 const out=[];
 for(let i=0;i<body.length;i++){
  const c=body[i];
  if(c!=='\\'){out.push(body.codePointAt(i));if(body.codePointAt(i)>0xffff)i++;continue;}
  const e=body[++i];
  switch(e){
   case 'n':out.push(10);break;case 't':out.push(9);break;case 'r':out.push(13);break;
   case '0':case '1':case '2':case '3':case '4':case '5':case '6':case '7':{
    let digits=e;while(digits.length<3&&/[0-7]/.test(body[i+1]||''))digits+=body[++i];
    out.push({byte:parseInt(digits,8)&255});break;
   }
   case 'x':{
    let digits='';while(/[0-9a-fA-F]/.test(body[i+1]||''))digits+=body[++i];
    if(!digits)throw new CError('\\x needs hexadecimal digits after it.',at);
    out.push({byte:parseInt(digits,16)&255});break;
   }
   case '\\':out.push(92);break;case '\'':out.push(39);break;case '"':out.push(34);break;case '?':out.push(63);break;
   case 'a':out.push(7);break;case 'b':out.push(8);break;case 'f':out.push(12);break;case 'v':out.push(11);break;case 'e':out.push(27);break;
   default:throw new CError('Unknown escape sequence \\'+e+'.',at,'The common escapes are \\n (new line), \\t (tab), \\\\ (backslash), \\" (double quote) and \\0 (the null character).');
  }
 }
 return out;
}
const encoder=new TextEncoder();
function stringBytes(token){
 const bytes=[];
 for(const unit of decodeEscapes(token.v.slice(1,-1),token)){
  if(typeof unit==='object')bytes.push(unit.byte);
  else if(unit<128)bytes.push(unit);
  else for(const b of encoder.encode(String.fromCodePoint(unit)))bytes.push(b);
 }
 return bytes;
}
function charValue(token){
 const units=decodeEscapes(token.v.slice(1,-1),token);
 if(!units.length)throw new CError('Empty character constant \'\'.',token,'A character constant holds exactly one character, eg \'a\'. For an empty string, use "".');
 if(units.length>1)throw new CError('Single quotes are for one character, but this has '+units.length+'.',token,'Use double quotes for text: "'+token.v.slice(1,-1)+'". Single quotes are only for a single character, like \'a\'.');
 const u=units[0];
 if(typeof u==='object')return u.byte<<24>>24;
 if(u>127)throw new CError('The character '+String.fromCodePoint(u)+' doesn’t fit in a char.',token,'A char holds one byte. Characters outside ASCII take several bytes in UTF-8, so store them in a string instead.');
 return u;
}
internal.stringBytes=stringBytes;
internal.charValue=charValue;

/* ===================================================================
 * pp-tokens → C tokens
 * =================================================================== */
const KEYWORDS=new Set(['auto','break','case','char','const','continue','default','do','double','else','enum','extern','float','for','goto','if','inline','int','long','register','restrict','return','short','signed','sizeof','static','struct','switch','typedef','union','unsigned','void','volatile','while','_Bool','bool','true','false','_Complex','_Alignof','alignof','_Atomic','_Generic','_Noreturn','_Static_assert','static_assert','_Thread_local','__inline','__restrict','__inline__','__restrict__','typeof','nullptr','constexpr']);

function cTokens(ppTokens){
 const out=[];
 for(const t of ppTokens){
  const base={line:t.line,col:t.col,file:t.file,ws:t.ws};
  if(t.k==='id')out.push({...base,k:KEYWORDS.has(t.v)?'kw':'id',v:t.v});
  else if(t.k==='num')out.push({...base,...parseNumber(t),v:t.v});
  else if(t.k==='chr')out.push({...base,k:'int',v:t.v,value:charValue(t),ctype:'int',isChar:true});
  else if(t.k==='str')out.push({...base,k:'str',v:t.v,bytes:stringBytes(t)});
  else if(t.k==='punct'){
   if(t.v==='#'||t.v==='##')throw new CError('A stray '+t.v+' in the code.',t,'# is only used at the start of preprocessor lines such as #include and #define.');
   out.push({...base,k:'p',v:t.v});
  }
 }
 return out;
}
const MAX_SAFE=BigInt(Number.MAX_SAFE_INTEGER);
const normalise=big=>(big<=MAX_SAFE&&big>=-MAX_SAFE)?Number(big):big;
internal.normalise=normalise;
function parseNumber(t){
 const s=t.v;
 const hex=/^0[xX]/.test(s);
 const isFloat=hex?/[.pP]/.test(s):(/[.eE]/.test(s)&&!/^0[bB]/.test(s));
 if(isFloat){
  const m=/^(.*?)([fFlL]?)$/.exec(s);
  let value;
  if(hex){
   const hm=/^0[xX]([0-9a-fA-F]*)(?:\.([0-9a-fA-F]*))?[pP]([+-]?\d+)$/.exec(m[1]);
   if(!hm)throw new CError('Invalid number '+s+'.',t);
   const whole=hm[1]||'0',frac=hm[2]||'';
   value=parseInt(whole+frac||'0',16)/Math.pow(16,frac.length)*Math.pow(2,Number(hm[3]));
  }else{
   if(!/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(m[1]))throw new CError('Invalid number '+s+'.',t,/[eE]$/.test(m[1])?'An exponent needs digits after the e, eg 1.5e3.':null);
   value=Number(m[1]);
  }
  const suffix=m[2].toLowerCase();
  if(suffix==='f')return {k:'float',value:Math.fround(value),ctype:'float'};
  return {k:'float',value,ctype:suffix==='l'?'long double':'double'};
 }
 const m=/^(0[xX][0-9a-fA-F]+|0[bB][01]+|[0-9]+)([uUlL]*)$/.exec(s);
 if(!m){
  if(/^0[0-7]*[89]/.test(s))throw new CError('Invalid digit in the octal number '+s+'.',t,'In C, a whole number that starts with 0 is octal (base 8), so it can only use the digits 0 to 7. Remove the leading 0 to write a normal number.');
  if(/^\d+[a-zA-Z_]/.test(s))throw new CError('Invalid number '+s+'.',t,'Names (identifiers) can’t start with a digit. Numbers can only end with the suffixes u, l or ll (or f for floats).');
  throw new CError('Invalid number '+s+'.',t);
 }
 const digits=m[1],suffix=m[2].toLowerCase();
 if(!['','u','l','ul','lu','ll','ull','llu'].includes(suffix))throw new CError('Invalid suffix "'+m[2]+'" on the number '+s+'.',t);
 let value;
 if(/^0[xX]/.test(digits)||/^0[bB]/.test(digits))value=BigInt(digits);
 else if(digits.length>1&&digits[0]==='0'){
  if(/[89]/.test(digits))throw new CError('Invalid digit in the octal number '+s+'.',t,'In C, a whole number that starts with 0 is octal (base 8), so it can only use the digits 0 to 7. Remove the leading 0 to write a normal number.');
  value=BigInt('0o'+digits.slice(1));
 }else value=BigInt(digits);
 const decimal=!/^0/.test(digits)||digits==='0';
 const unsigned=suffix.includes('u'),longs=(suffix.match(/l/g)||[]).length;
 const candidates=[];
 if(!longs){if(!unsigned){candidates.push('int');if(!decimal)candidates.push('unsigned int');}else candidates.push('unsigned int');}
 if(longs<=1){if(!unsigned){candidates.push('long');if(!decimal)candidates.push('unsigned long');}else candidates.push('unsigned long');}
 if(!unsigned){candidates.push('long long');if(!decimal)candidates.push('unsigned long long');}else candidates.push('unsigned long long');
 const limits={'int':2n**31n-1n,'unsigned int':2n**32n-1n,'long':2n**63n-1n,'unsigned long':2n**64n-1n,'long long':2n**63n-1n,'unsigned long long':2n**64n-1n};
 const type=candidates.find(c=>value<=limits[c]);
 if(!type)throw new CError('The number '+s+' is too big for any C integer type.',t,'The largest whole-number type, unsigned long long, holds up to 18446744073709551615. For bigger numbers, use a double (which is approximate).');
 return {k:'int',value:normalise(value),ctype:type};
}

/* Lexes and preprocesses the learner's file (and, in tests mode, the test file). */
internal.preprocess=function(compiler,files){
 const pp=new Preprocessor(compiler);
 compiler.preprocessor=pp;
 const tokens=[];
 for(const {name,source} of files){
  for(const t of cTokens(pp.file(lex(source,name))))tokens.push(t);
 }
 return tokens;
};
})(typeof globalThis!=='undefined'?globalThis:self);
