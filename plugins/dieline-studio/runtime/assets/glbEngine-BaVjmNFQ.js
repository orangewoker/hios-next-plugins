import{a3 as Ft,a4 as io,a5 as Gt,g as on,i as He,a6 as ro,a7 as Qe,a8 as Ve,a9 as xt,aa as Gi,x as Vt,ab as aa,ac as Hi,ad as Ht,ae as Je,w as $t,af as Jt,D as Bt,ag as Tt,J as hn,V as Ce,ah as ao,ai as Pn,s as Un,F as Vi,aj as oo,c as Ct,ak as Ti,al as je,am as so,X as bn,an as co,ao as jn,a as vt,u as kt,ap as un,aq as mn,ar as Ln,as as sn,at as lo,t as fo,au as _n,L as gt,U as Vn,av as wn,aw as gn,A as Ai,e as dn,ax as uo,N as nn,ay as ki,az as po,aA as ho,aB as Sn,aC as mo,aD as _o,aE as go,aF as vo,aG as So,aH as Eo,aI as xo,aJ as Mo,aK as To,aL as Ao,aM as Ro,aN as bo,aO as Co,aP as Po,aQ as Lo,aR as oa,v as kn,aS as On,aT as Tn,aU as sa,aV as Wt,aW as wo,aX as Uo,aY as Ri,aZ as Do,a_ as bi,a$ as Io,b0 as No,b1 as yo,b2 as Oe,P as Oo,Y as Fo,b3 as Bo,b4 as Xt,B as an,a2 as Fn,b5 as Go,b6 as zt,b7 as An,b8 as jt,b9 as Ho,ba as ca,bb as la,bc as fa,bd as Wn,be as ua,bf as da,bg as pa,d as ha,bh as Kn,bi as Pt,bj as Vo,bk as ko,bl as Wo,bm as zo,bn as ma,bo as Xo,bp as Ko,bq as qo,br as Qn,bs as Jn,bt as ei,bu as ti,bv as Wi,bw as zi,bx as Xi,by as Ki,bz as qi,bA as Yi,bB as Zi,bC as $i,bD as ji,bE as hi,bF as Qi,bG as Ji,bH as er,bI as tr,bJ as nr,bK as ir,bL as rr,bM as ar,bN as or,bO as sr,bP as cr,bQ as lr,bR as fr,bS as ur,bT as dr,bU as pr,bV as hr,bW as mr,bX as _r,bY as gr,bZ as mi,b_ as vr,b$ as Yo,c0 as Zo,c1 as $o,c2 as jo,c3 as Qo,c4 as Jo,c5 as es,c6 as ts,c7 as Sr,c8 as ns,c9 as Bn,ca as is,cb as Er,cc as xr,cd as Mr,ce as _a,cf as rs,cg as Tr,ch as as,ci as ga,cj as _i,ck as va,cl as os,cm as Sa,cn as Ea,co as xa,a1 as Ma,cp as Ta,cq as Aa,cr as Ra,cs as Ar,ct as ba,cu as ni,cv as ii,cw as ss,cx as cs,cy as Rr,cz as Et,cA as ls,cB as fs,cC as us,cD as ds,cE as ps,cF as hs,cG as zn,cH as ms,cI as _s,cJ as gs,cK as vs,cL as gi,cM as Ca,cN as Ss,cO as Cn,cP as Pa,l as Lt,cQ as Es,cR as xs,Z as Ms,cS as Ts,Q as La,cT as As,cU as wa,cV as Rs,cW as bs,cX as Cs,cY as Ps,cZ as ri,c_ as Ls,k as Ua,c$ as ws,d0 as Ci,d1 as Us,d2 as Da,d3 as Ds,d4 as Ia,G as Gn,b as Is,d5 as Ns,d6 as ys,d7 as Os,d8 as Fs,d9 as Na,da as Bs,db as br,dc as Cr,dd as Pr,de as Gs,o as Xn,df as Hs,f as Vs,dg as ks}from"./three-core-DzBvaV-_.js";import{o as Rt,a as vi,e as Ws,r as zs,s as Xs,l as Lr,n as Ks}from"./zod-yqTJmz6X.js";function ya(){let e=null,n=!1,t=null,i=null;function r(a,o){t(a,o),i=e.requestAnimationFrame(r)}return{start:function(){n!==!0&&t!==null&&e!==null&&(i=e.requestAnimationFrame(r),n=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(a){t=a},setContext:function(a){e=a}}}function qs(e){const n=new WeakMap;function t(c,f){const h=c.array,g=c.usage,_=h.byteLength,p=e.createBuffer();e.bindBuffer(f,p),e.bufferData(f,h,g),c.onUploadCallback();let v;if(h instanceof Float32Array)v=e.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)v=e.HALF_FLOAT;else if(h instanceof Uint16Array)c.isFloat16BufferAttribute?v=e.HALF_FLOAT:v=e.UNSIGNED_SHORT;else if(h instanceof Int16Array)v=e.SHORT;else if(h instanceof Uint32Array)v=e.UNSIGNED_INT;else if(h instanceof Int32Array)v=e.INT;else if(h instanceof Int8Array)v=e.BYTE;else if(h instanceof Uint8Array)v=e.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)v=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:v,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:_}}function i(c,f,h){const g=f.array,_=f.updateRanges;if(e.bindBuffer(h,c),_.length===0)e.bufferSubData(h,0,g);else{_.sort((v,T)=>v.start-T.start);let p=0;for(let v=1;v<_.length;v++){const T=_[p],w=_[v];w.start<=T.start+T.count+1?T.count=Math.max(T.count,w.start+w.count-T.start):(++p,_[p]=w)}_.length=p+1;for(let v=0,T=_.length;v<T;v++){const w=_[v];e.bufferSubData(h,w.start*g.BYTES_PER_ELEMENT,g,w.start,w.count)}f.clearUpdateRanges()}f.onUploadCallback()}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);const f=n.get(c);f&&(e.deleteBuffer(f.buffer),n.delete(c))}function o(c,f){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const g=n.get(c);(!g||g.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const h=n.get(c);if(h===void 0)n.set(c,t(c,f));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,c,f),h.version=c.version}}return{get:r,remove:a,update:o}}var Ys=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zs=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,$s=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,js=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qs=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Js=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ec=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,tc=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nc=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,ic=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rc=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ac=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,oc=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,sc=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,cc=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lc=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,fc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,uc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dc=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,pc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,hc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,mc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_c=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,gc=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,vc=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Sc=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Ec=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,xc=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tc=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ac="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rc=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,bc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Cc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Pc=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Lc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,wc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Uc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Dc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ic=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,yc=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Oc=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Fc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bc=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gc=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Hc=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Vc=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,kc=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Wc=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,zc=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xc=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Kc=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,qc=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Yc=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Zc=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$c=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,jc=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Qc=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jc=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,el=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,tl=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,nl=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,il=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,rl=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,al=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ol=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,sl=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cl=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ll=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fl=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ul=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dl=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,pl=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,hl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ml=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_l=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,gl=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,vl=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sl=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,El=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xl=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ml=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Tl=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Al=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rl=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bl=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Cl=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Pl=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ll=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wl=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Ul=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Dl=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Il=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Nl=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,yl=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ol=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Fl=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Bl=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gl=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hl=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Vl=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,kl=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Wl=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,zl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Xl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ql=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Yl=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Zl=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$l=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jl=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ql=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jl=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ef=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,tf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,nf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,rf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,af=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,of=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,cf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,lf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ff=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,df=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,hf=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mf=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,_f=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,gf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ef=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Mf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Af=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Rf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Cf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Pf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ue={alphahash_fragment:Ys,alphahash_pars_fragment:Zs,alphamap_fragment:$s,alphamap_pars_fragment:js,alphatest_fragment:Qs,alphatest_pars_fragment:Js,aomap_fragment:ec,aomap_pars_fragment:tc,batching_pars_vertex:nc,batching_vertex:ic,begin_vertex:rc,beginnormal_vertex:ac,bsdfs:oc,iridescence_fragment:sc,bumpmap_pars_fragment:cc,clipping_planes_fragment:lc,clipping_planes_pars_fragment:fc,clipping_planes_pars_vertex:uc,clipping_planes_vertex:dc,color_fragment:pc,color_pars_fragment:hc,color_pars_vertex:mc,color_vertex:_c,common:gc,cube_uv_reflection_fragment:vc,defaultnormal_vertex:Sc,displacementmap_pars_vertex:Ec,displacementmap_vertex:xc,emissivemap_fragment:Mc,emissivemap_pars_fragment:Tc,colorspace_fragment:Ac,colorspace_pars_fragment:Rc,envmap_fragment:bc,envmap_common_pars_fragment:Cc,envmap_pars_fragment:Pc,envmap_pars_vertex:Lc,envmap_physical_pars_fragment:Hc,envmap_vertex:wc,fog_vertex:Uc,fog_pars_vertex:Dc,fog_fragment:Ic,fog_pars_fragment:Nc,gradientmap_pars_fragment:yc,lightmap_pars_fragment:Oc,lights_lambert_fragment:Fc,lights_lambert_pars_fragment:Bc,lights_pars_begin:Gc,lights_toon_fragment:Vc,lights_toon_pars_fragment:kc,lights_phong_fragment:Wc,lights_phong_pars_fragment:zc,lights_physical_fragment:Xc,lights_physical_pars_fragment:Kc,lights_fragment_begin:qc,lights_fragment_maps:Yc,lights_fragment_end:Zc,lightprobes_pars_fragment:$c,logdepthbuf_fragment:jc,logdepthbuf_pars_fragment:Qc,logdepthbuf_pars_vertex:Jc,logdepthbuf_vertex:el,map_fragment:tl,map_pars_fragment:nl,map_particle_fragment:il,map_particle_pars_fragment:rl,metalnessmap_fragment:al,metalnessmap_pars_fragment:ol,morphinstance_vertex:sl,morphcolor_vertex:cl,morphnormal_vertex:ll,morphtarget_pars_vertex:fl,morphtarget_vertex:ul,normal_fragment_begin:dl,normal_fragment_maps:pl,normal_pars_fragment:hl,normal_pars_vertex:ml,normal_vertex:_l,normalmap_pars_fragment:gl,clearcoat_normal_fragment_begin:vl,clearcoat_normal_fragment_maps:Sl,clearcoat_pars_fragment:El,iridescence_pars_fragment:xl,opaque_fragment:Ml,packing:Tl,premultiplied_alpha_fragment:Al,project_vertex:Rl,dithering_fragment:bl,dithering_pars_fragment:Cl,roughnessmap_fragment:Pl,roughnessmap_pars_fragment:Ll,shadowmap_pars_fragment:wl,shadowmap_pars_vertex:Ul,shadowmap_vertex:Dl,shadowmask_pars_fragment:Il,skinbase_vertex:Nl,skinning_pars_vertex:yl,skinning_vertex:Ol,skinnormal_vertex:Fl,specularmap_fragment:Bl,specularmap_pars_fragment:Gl,tonemapping_fragment:Hl,tonemapping_pars_fragment:Vl,transmission_fragment:kl,transmission_pars_fragment:Wl,uv_pars_fragment:zl,uv_pars_vertex:Xl,uv_vertex:Kl,worldpos_vertex:ql,background_vert:Yl,background_frag:Zl,backgroundCube_vert:$l,backgroundCube_frag:jl,cube_vert:Ql,cube_frag:Jl,depth_vert:ef,depth_frag:tf,distance_vert:nf,distance_frag:rf,equirect_vert:af,equirect_frag:of,linedashed_vert:sf,linedashed_frag:cf,meshbasic_vert:lf,meshbasic_frag:ff,meshlambert_vert:uf,meshlambert_frag:df,meshmatcap_vert:pf,meshmatcap_frag:hf,meshnormal_vert:mf,meshnormal_frag:_f,meshphong_vert:gf,meshphong_frag:vf,meshphysical_vert:Sf,meshphysical_frag:Ef,meshtoon_vert:xf,meshtoon_frag:Mf,points_vert:Tf,points_frag:Af,shadow_vert:Rf,shadow_frag:bf,sprite_vert:Cf,sprite_frag:Pf},se={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new Ce},probesMax:{value:new Ce},probesResolution:{value:new Ce}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},Ot={basic:{uniforms:Et([se.common,se.specularmap,se.envmap,se.aomap,se.lightmap,se.fog]),vertexShader:Ue.meshbasic_vert,fragmentShader:Ue.meshbasic_frag},lambert:{uniforms:Et([se.common,se.specularmap,se.envmap,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.fog,se.lights,{emissive:{value:new He(0)},envMapIntensity:{value:1}}]),vertexShader:Ue.meshlambert_vert,fragmentShader:Ue.meshlambert_frag},phong:{uniforms:Et([se.common,se.specularmap,se.envmap,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.fog,se.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ue.meshphong_vert,fragmentShader:Ue.meshphong_frag},standard:{uniforms:Et([se.common,se.envmap,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.roughnessmap,se.metalnessmap,se.fog,se.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ue.meshphysical_vert,fragmentShader:Ue.meshphysical_frag},toon:{uniforms:Et([se.common,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.gradientmap,se.fog,se.lights,{emissive:{value:new He(0)}}]),vertexShader:Ue.meshtoon_vert,fragmentShader:Ue.meshtoon_frag},matcap:{uniforms:Et([se.common,se.bumpmap,se.normalmap,se.displacementmap,se.fog,{matcap:{value:null}}]),vertexShader:Ue.meshmatcap_vert,fragmentShader:Ue.meshmatcap_frag},points:{uniforms:Et([se.points,se.fog]),vertexShader:Ue.points_vert,fragmentShader:Ue.points_frag},dashed:{uniforms:Et([se.common,se.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ue.linedashed_vert,fragmentShader:Ue.linedashed_frag},depth:{uniforms:Et([se.common,se.displacementmap]),vertexShader:Ue.depth_vert,fragmentShader:Ue.depth_frag},normal:{uniforms:Et([se.common,se.bumpmap,se.normalmap,se.displacementmap,{opacity:{value:1}}]),vertexShader:Ue.meshnormal_vert,fragmentShader:Ue.meshnormal_frag},sprite:{uniforms:Et([se.sprite,se.fog]),vertexShader:Ue.sprite_vert,fragmentShader:Ue.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ue.background_vert,fragmentShader:Ue.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:Ue.backgroundCube_vert,fragmentShader:Ue.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ue.cube_vert,fragmentShader:Ue.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ue.equirect_vert,fragmentShader:Ue.equirect_frag},distance:{uniforms:Et([se.common,se.displacementmap,{referencePosition:{value:new Ce},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ue.distance_vert,fragmentShader:Ue.distance_frag},shadow:{uniforms:Et([se.lights,se.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:Ue.shadow_vert,fragmentShader:Ue.shadow_frag}};Ot.physical={uniforms:Et([Ot.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:Ue.meshphysical_vert,fragmentShader:Ue.meshphysical_frag};const Nn={r:0,b:0,g:0},Lf=new Vt,Oa=new Oe;Oa.set(-1,0,0,0,1,0,0,0,1);function wf(e,n,t,i,r,a){const o=new He(0);let c=r===!0?0:1,f,h,g=null,_=0,p=null;function v(R){let C=R.isScene===!0?R.background:null;if(C&&C.isTexture){const E=R.backgroundBlurriness>0;C=n.get(C,E)}return C}function T(R){let C=!1;const E=v(R);E===null?d(o,c):E&&E.isColor&&(d(E,1),C=!0);const L=e.xr.getEnvironmentBlendMode();L==="additive"?t.buffers.color.setClear(0,0,0,1,a):L==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,a),(e.autoClear||C)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function w(R,C){const E=v(C);E&&(E.isCubeTexture||E.mapping===Kn)?(h===void 0&&(h=new Ct(new Ai(1,1,1),new Xt({name:"BackgroundCubeMaterial",uniforms:_i(Ot.backgroundCube.uniforms),vertexShader:Ot.backgroundCube.vertexShader,fragmentShader:Ot.backgroundCube.fragmentShader,side:Tt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(L,M,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),h.material.uniforms.envMap.value=E,h.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Lf.makeRotationFromEuler(C.backgroundRotation)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(Oa),h.material.toneMapped=Je.getTransfer(E.colorSpace)!==je,(g!==E||_!==E.version||p!==e.toneMapping)&&(h.material.needsUpdate=!0,g=E,_=E.version,p=e.toneMapping),h.layers.enableAll(),R.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(f===void 0&&(f=new Ct(new ha(2,2),new Xt({name:"BackgroundMaterial",uniforms:_i(Ot.background.uniforms),vertexShader:Ot.background.vertexShader,fragmentShader:Ot.background.fragmentShader,side:hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),Object.defineProperty(f.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(f)),f.material.uniforms.t2D.value=E,f.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,f.material.toneMapped=Je.getTransfer(E.colorSpace)!==je,E.matrixAutoUpdate===!0&&E.updateMatrix(),f.material.uniforms.uvTransform.value.copy(E.matrix),(g!==E||_!==E.version||p!==e.toneMapping)&&(f.material.needsUpdate=!0,g=E,_=E.version,p=e.toneMapping),f.layers.enableAll(),R.unshift(f,f.geometry,f.material,0,0,null))}function d(R,C){R.getRGB(Nn,ga(e)),t.buffers.color.setClear(Nn.r,Nn.g,Nn.b,C,a)}function l(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0)}return{getClearColor:function(){return o},setClearColor:function(R,C=1){o.set(R),c=C,d(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(R){c=R,d(o,c)},render:T,addToRenderList:w,dispose:l}}function Uf(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},r=p(null);let a=r,o=!1;function c(I,G,j,Z,W){let K=!1;const k=_(I,Z,j,G);a!==k&&(a=k,h(a.object)),K=v(I,Z,j,W),K&&T(I,Z,j,W),W!==null&&n.update(W,e.ELEMENT_ARRAY_BUFFER),(K||o)&&(o=!1,E(I,G,j,Z),W!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(W).buffer))}function f(){return e.createVertexArray()}function h(I){return e.bindVertexArray(I)}function g(I){return e.deleteVertexArray(I)}function _(I,G,j,Z){const W=Z.wireframe===!0;let K=i[G.id];K===void 0&&(K={},i[G.id]=K);const k=I.isInstancedMesh===!0?I.id:0;let $=K[k];$===void 0&&($={},K[k]=$);let le=$[j.id];le===void 0&&(le={},$[j.id]=le);let ge=le[W];return ge===void 0&&(ge=p(f()),le[W]=ge),ge}function p(I){const G=[],j=[],Z=[];for(let W=0;W<t;W++)G[W]=0,j[W]=0,Z[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:G,enabledAttributes:j,attributeDivisors:Z,object:I,attributes:{},index:null}}function v(I,G,j,Z){const W=a.attributes,K=G.attributes;let k=0;const $=j.getAttributes();for(const le in $)if($[le].location>=0){const ve=W[le];let xe=K[le];if(xe===void 0&&(le==="instanceMatrix"&&I.instanceMatrix&&(xe=I.instanceMatrix),le==="instanceColor"&&I.instanceColor&&(xe=I.instanceColor)),ve===void 0||ve.attribute!==xe||xe&&ve.data!==xe.data)return!0;k++}return a.attributesNum!==k||a.index!==Z}function T(I,G,j,Z){const W={},K=G.attributes;let k=0;const $=j.getAttributes();for(const le in $)if($[le].location>=0){let ve=K[le];ve===void 0&&(le==="instanceMatrix"&&I.instanceMatrix&&(ve=I.instanceMatrix),le==="instanceColor"&&I.instanceColor&&(ve=I.instanceColor));const xe={};xe.attribute=ve,ve&&ve.data&&(xe.data=ve.data),W[le]=xe,k++}a.attributes=W,a.attributesNum=k,a.index=Z}function w(){const I=a.newAttributes;for(let G=0,j=I.length;G<j;G++)I[G]=0}function d(I){l(I,0)}function l(I,G){const j=a.newAttributes,Z=a.enabledAttributes,W=a.attributeDivisors;j[I]=1,Z[I]===0&&(e.enableVertexAttribArray(I),Z[I]=1),W[I]!==G&&(e.vertexAttribDivisor(I,G),W[I]=G)}function R(){const I=a.newAttributes,G=a.enabledAttributes;for(let j=0,Z=G.length;j<Z;j++)G[j]!==I[j]&&(e.disableVertexAttribArray(j),G[j]=0)}function C(I,G,j,Z,W,K,k){k===!0?e.vertexAttribIPointer(I,G,j,W,K):e.vertexAttribPointer(I,G,j,Z,W,K)}function E(I,G,j,Z){w();const W=Z.attributes,K=j.getAttributes(),k=G.defaultAttributeValues;for(const $ in K){const le=K[$];if(le.location>=0){let ge=W[$];if(ge===void 0&&($==="instanceMatrix"&&I.instanceMatrix&&(ge=I.instanceMatrix),$==="instanceColor"&&I.instanceColor&&(ge=I.instanceColor)),ge!==void 0){const ve=ge.normalized,xe=ge.itemSize,Ye=n.get(ge);if(Ye===void 0)continue;const st=Ye.buffer,We=Ye.type,q=Ye.bytesPerElement,te=We===e.INT||We===e.UNSIGNED_INT||ge.gpuType===ma;if(ge.isInterleavedBufferAttribute){const Q=ge.data,be=Q.stride,Pe=ge.offset;if(Q.isInstancedInterleavedBuffer){for(let Ae=0;Ae<le.locationSize;Ae++)l(le.location+Ae,Q.meshPerAttribute);I.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let Ae=0;Ae<le.locationSize;Ae++)d(le.location+Ae);e.bindBuffer(e.ARRAY_BUFFER,st);for(let Ae=0;Ae<le.locationSize;Ae++)C(le.location+Ae,xe/le.locationSize,We,ve,be*q,(Pe+xe/le.locationSize*Ae)*q,te)}else{if(ge.isInstancedBufferAttribute){for(let Q=0;Q<le.locationSize;Q++)l(le.location+Q,ge.meshPerAttribute);I.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Q=0;Q<le.locationSize;Q++)d(le.location+Q);e.bindBuffer(e.ARRAY_BUFFER,st);for(let Q=0;Q<le.locationSize;Q++)C(le.location+Q,xe/le.locationSize,We,ve,xe*q,xe/le.locationSize*Q*q,te)}}else if(k!==void 0){const ve=k[$];if(ve!==void 0)switch(ve.length){case 2:e.vertexAttrib2fv(le.location,ve);break;case 3:e.vertexAttrib3fv(le.location,ve);break;case 4:e.vertexAttrib4fv(le.location,ve);break;default:e.vertexAttrib1fv(le.location,ve)}}}}R()}function L(){x();for(const I in i){const G=i[I];for(const j in G){const Z=G[j];for(const W in Z){const K=Z[W];for(const k in K)g(K[k].object),delete K[k];delete Z[W]}}delete i[I]}}function M(I){if(i[I.id]===void 0)return;const G=i[I.id];for(const j in G){const Z=G[j];for(const W in Z){const K=Z[W];for(const k in K)g(K[k].object),delete K[k];delete Z[W]}}delete i[I.id]}function D(I){for(const G in i){const j=i[G];for(const Z in j){const W=j[Z];if(W[I.id]===void 0)continue;const K=W[I.id];for(const k in K)g(K[k].object),delete K[k];delete W[I.id]}}}function m(I){for(const G in i){const j=i[G],Z=I.isInstancedMesh===!0?I.id:0,W=j[Z];if(W!==void 0){for(const K in W){const k=W[K];for(const $ in k)g(k[$].object),delete k[$];delete W[K]}delete j[Z],Object.keys(j).length===0&&delete i[G]}}}function x(){O(),o=!0,a!==r&&(a=r,h(a.object))}function O(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:c,reset:x,resetDefaultState:O,dispose:L,releaseStatesOfGeometry:M,releaseStatesOfObject:m,releaseStatesOfProgram:D,initAttributes:w,enableAttribute:d,disableUnusedAttributes:R}}function Df(e,n,t){let i;function r(f){i=f}function a(f,h){e.drawArrays(i,f,h),t.update(h,i,1)}function o(f,h,g){g!==0&&(e.drawArraysInstanced(i,f,h,g),t.update(h,i,g))}function c(f,h,g){if(g===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,f,0,h,0,g);let p=0;for(let v=0;v<g;v++)p+=h[v];t.update(p,i,1)}this.setMode=r,this.render=a,this.renderInstances=o,this.renderMultiDraw=c}function If(e,n,t,i){let r;function a(){if(r!==void 0)return r;if(n.has("EXT_texture_filter_anisotropic")===!0){const D=n.get("EXT_texture_filter_anisotropic");r=e.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(D){return!(D!==kt&&i.convert(D)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function c(D){const m=D===Jt&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(D!==Ft&&i.convert(D)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&D!==jt&&!m)}function f(D){if(D==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=t.precision!==void 0?t.precision:"highp";const g=f(h);g!==h&&(Ve("WebGLRenderer:",h,"not supported, using",g,"instead."),h=g);const _=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control");t.reversedDepthBuffer===!0&&p===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const v=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),T=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),w=e.getParameter(e.MAX_TEXTURE_SIZE),d=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),l=e.getParameter(e.MAX_VERTEX_ATTRIBS),R=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),C=e.getParameter(e.MAX_VARYING_VECTORS),E=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),L=e.getParameter(e.MAX_SAMPLES),M=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:f,textureFormatReadable:o,textureTypeReadable:c,precision:h,logarithmicDepthBuffer:_,reversedDepthBuffer:p,maxTextures:v,maxVertexTextures:T,maxTextureSize:w,maxCubemapSize:d,maxAttributes:l,maxVertexUniforms:R,maxVaryings:C,maxFragmentUniforms:E,maxSamples:L,samples:M}}function Nf(e){const n=this;let t=null,i=0,r=!1,a=!1;const o=new Oo,c=new Oe,f={value:null,needsUpdate:!1};this.uniform=f,this.numPlanes=0,this.numIntersection=0,this.init=function(_,p){const v=_.length!==0||p||i!==0||r;return r=p,i=_.length,v},this.beginShadows=function(){a=!0,g(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(_,p){t=g(_,p,0)},this.setState=function(_,p,v){const T=_.clippingPlanes,w=_.clipIntersection,d=_.clipShadows,l=e.get(_);if(!r||T===null||T.length===0||a&&!d)a?g(null):h();else{const R=a?0:i,C=R*4;let E=l.clippingState||null;f.value=E,E=g(T,p,C,v);for(let L=0;L!==C;++L)E[L]=t[L];l.clippingState=E,this.numIntersection=w?this.numPlanes:0,this.numPlanes+=R}};function h(){f.value!==t&&(f.value=t,f.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function g(_,p,v,T){const w=_!==null?_.length:0;let d=null;if(w!==0){if(d=f.value,T!==!0||d===null){const l=v+w*4,R=p.matrixWorldInverse;c.getNormalMatrix(R),(d===null||d.length<l)&&(d=new Float32Array(l));for(let C=0,E=v;C!==w;++C,E+=4)o.copy(_[C]).applyMatrix4(R,c),o.normal.toArray(d,E),d[E+3]=o.constant}f.value=d,f.needsUpdate=!0}return n.numPlanes=w,n.numIntersection=0,d}}const Qt=4,wr=[.125,.215,.35,.446,.526,.582],rn=20,yf=256,En=new Ti,Ur=new He;let ai=null,oi=0,si=0,ci=!1;const Of=new Ce;class Dr{constructor(n){this._renderer=n,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(n,t=0,i=.1,r=100,a={}){const{size:o=256,position:c=Of}=a;ai=this._renderer.getRenderTarget(),oi=this._renderer.getActiveCubeFace(),si=this._renderer.getActiveMipmapLevel(),ci=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const f=this._allocateTargets();return f.depthBuffer=!0,this._sceneToCubeUV(n,i,r,f,c),t>0&&this._blur(f,0,0,t),this._applyPMREM(f),this._cleanup(f),f}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=yr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Nr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(n){this._lodMax=Math.floor(Math.log2(n)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let n=0;n<this._lodMeshes.length;n++)this._lodMeshes[n].geometry.dispose()}_cleanup(n){this._renderer.setRenderTarget(ai,oi,si),this._renderer.xr.enabled=ci,n.scissorTest=!1,fn(n,0,0,n.width,n.height)}_fromTexture(n,t){n.mapping===wn||n.mapping===gn?this._setSize(n.image.length===0?16:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4),ai=this._renderer.getRenderTarget(),oi=this._renderer.getActiveCubeFace(),si=this._renderer.getActiveMipmapLevel(),ci=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(n,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const n=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:gt,minFilter:gt,generateMipmaps:!1,type:Jt,format:kt,colorSpace:Pt,depthBuffer:!1},r=Ir(n,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==n||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ir(n,t,i);const{_lodMax:a}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Ff(a)),this._blurMaterial=Gf(a,n,t),this._ggxMaterial=Bf(a,n,t)}return r}_compileMaterial(n){const t=new Ct(new Un,n);this._renderer.compile(t,En)}_sceneToCubeUV(n,t,i,r,a){const f=new bn(90,1,t,i),h=[1,-1,1,1,1,1],g=[1,1,1,-1,-1,-1],_=this._renderer,p=_.autoClear,v=_.toneMapping;_.getClearColor(Ur),_.toneMapping=Gt,_.autoClear=!1,_.state.buffers.depth.getReversed()&&(_.setRenderTarget(r),_.clearDepth(),_.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ct(new Ai,new dn({name:"PMREM.Background",side:Tt,depthWrite:!1,depthTest:!1})));const w=this._backgroundBox,d=w.material;let l=!1;const R=n.background;R?R.isColor&&(d.color.copy(R),n.background=null,l=!0):(d.color.copy(Ur),l=!0);for(let C=0;C<6;C++){const E=C%3;E===0?(f.up.set(0,h[C],0),f.position.set(a.x,a.y,a.z),f.lookAt(a.x+g[C],a.y,a.z)):E===1?(f.up.set(0,0,h[C]),f.position.set(a.x,a.y,a.z),f.lookAt(a.x,a.y+g[C],a.z)):(f.up.set(0,h[C],0),f.position.set(a.x,a.y,a.z),f.lookAt(a.x,a.y,a.z+g[C]));const L=this._cubeSize;fn(r,E*L,C>2?L:0,L,L),_.setRenderTarget(r),l&&_.render(w,f),_.render(n,f)}_.toneMapping=v,_.autoClear=p,n.background=R}_textureToCubeUV(n,t){const i=this._renderer,r=n.mapping===wn||n.mapping===gn;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=yr()),this._cubemapMaterial.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Nr());const a=r?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=a;const c=a.uniforms;c.envMap.value=n;const f=this._cubeSize;fn(t,0,0,3*f,2*f),i.setRenderTarget(t),i.render(o,En)}_applyPMREM(n){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const r=this._lodMeshes.length;for(let a=1;a<r;a++)this._applyGGXFilter(n,a-1,a);t.autoClear=i}_applyGGXFilter(n,t,i){const r=this._renderer,a=this._pingPongRenderTarget,o=this._ggxMaterial,c=this._lodMeshes[i];c.material=o;const f=o.uniforms,h=i/(this._lodMeshes.length-1),g=t/(this._lodMeshes.length-1),_=Math.sqrt(h*h-g*g),p=0+h*1.25,v=_*p,{_lodMax:T}=this,w=this._sizeLods[i],d=3*w*(i>T-Qt?i-T+Qt:0),l=4*(this._cubeSize-w);f.envMap.value=n.texture,f.roughness.value=v,f.mipInt.value=T-t,fn(a,d,l,3*w,2*w),r.setRenderTarget(a),r.render(c,En),f.envMap.value=a.texture,f.roughness.value=0,f.mipInt.value=T-i,fn(n,d,l,3*w,2*w),r.setRenderTarget(n),r.render(c,En)}_blur(n,t,i,r,a){const o=this._pingPongRenderTarget;this._halfBlur(n,o,t,i,r,"latitudinal",a),this._halfBlur(o,n,i,i,r,"longitudinal",a)}_halfBlur(n,t,i,r,a,o,c){const f=this._renderer,h=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&Qe("blur direction must be either latitudinal or longitudinal!");const g=3,_=this._lodMeshes[r];_.material=h;const p=h.uniforms,v=this._sizeLods[i]-1,T=isFinite(a)?Math.PI/(2*v):2*Math.PI/(2*rn-1),w=a/T,d=isFinite(a)?1+Math.floor(g*w):rn;d>rn&&Ve(`sigmaRadians, ${a}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${rn}`);const l=[];let R=0;for(let D=0;D<rn;++D){const m=D/w,x=Math.exp(-m*m/2);l.push(x),D===0?R+=x:D<d&&(R+=2*x)}for(let D=0;D<l.length;D++)l[D]=l[D]/R;p.envMap.value=n.texture,p.samples.value=d,p.weights.value=l,p.latitudinal.value=o==="latitudinal",c&&(p.poleAxis.value=c);const{_lodMax:C}=this;p.dTheta.value=T,p.mipInt.value=C-i;const E=this._sizeLods[r],L=3*E*(r>C-Qt?r-C+Qt:0),M=4*(this._cubeSize-E);fn(t,L,M,3*E,2*E),f.setRenderTarget(t),f.render(_,En)}}function Ff(e){const n=[],t=[],i=[];let r=e;const a=e-Qt+1+wr.length;for(let o=0;o<a;o++){const c=Math.pow(2,r);n.push(c);let f=1/c;o>e-Qt?f=wr[o-e+Qt-1]:o===0&&(f=0),t.push(f);const h=1/(c-2),g=-h,_=1+h,p=[g,g,_,g,_,_,g,g,_,_,g,_],v=6,T=6,w=3,d=2,l=1,R=new Float32Array(w*T*v),C=new Float32Array(d*T*v),E=new Float32Array(l*T*v);for(let M=0;M<v;M++){const D=M%3*2/3-1,m=M>2?0:-1,x=[D,m,0,D+2/3,m,0,D+2/3,m+1,0,D,m,0,D+2/3,m+1,0,D,m+1,0];R.set(x,w*T*M),C.set(p,d*T*M);const O=[M,M,M,M,M,M];E.set(O,l*T*M)}const L=new Un;L.setAttribute("position",new an(R,w)),L.setAttribute("uv",new an(C,d)),L.setAttribute("faceIndex",new an(E,l)),i.push(new Ct(L,null)),r>Qt&&r--}return{lodMeshes:i,sizeLods:n,sigmas:t}}function Ir(e,n,t){const i=new Ht(e,n,t);return i.texture.mapping=Kn,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function fn(e,n,t,i,r){e.viewport.set(n,t,i,r),e.scissor.set(n,t,i,r)}function Bf(e,n,t){return new Xt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:yf,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:qn(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function Gf(e,n,t){const i=new Float32Array(rn),r=new Ce(0,1,0);return new Xt({name:"SphericalGaussianBlur",defines:{n:rn,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:qn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function Nr(){return new Xt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:qn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function yr(){return new Xt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:qn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function qn(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}class Fa extends Ht{constructor(n=1,t={}){super(n,n,t),this.isWebGLCubeRenderTarget=!0;const i={width:n,height:n,depth:1},r=[i,i,i,i,i,i];this.texture=new va(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(n,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ai(5,5,5),a=new Xt({name:"CubemapFromEquirect",uniforms:_i(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Tt,blending:zt});a.uniforms.tEquirect.value=t;const o=new Ct(r,a),c=t.minFilter;return t.minFilter===$t&&(t.minFilter=gt),new os(1,10,this).update(n,o),t.minFilter=c,o.geometry.dispose(),o.material.dispose(),this}clear(n,t=!0,i=!0,r=!0){const a=n.getRenderTarget();for(let o=0;o<6;o++)n.setRenderTarget(this,o),n.clear(t,i,r);n.setRenderTarget(a)}}function Hf(e){let n=new WeakMap,t=new WeakMap,i=null;function r(p,v=!1){return p==null?null:v?o(p):a(p)}function a(p){if(p&&p.isTexture){const v=p.mapping;if(v===ni||v===ii)if(n.has(p)){const T=n.get(p).texture;return c(T,p.mapping)}else{const T=p.image;if(T&&T.height>0){const w=new Fa(T.height);return w.fromEquirectangularTexture(e,p),n.set(p,w),p.addEventListener("dispose",h),c(w.texture,p.mapping)}else return null}}return p}function o(p){if(p&&p.isTexture){const v=p.mapping,T=v===ni||v===ii,w=v===wn||v===gn;if(T||w){let d=t.get(p);const l=d!==void 0?d.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==l)return i===null&&(i=new Dr(e)),d=T?i.fromEquirectangular(p,d):i.fromCubemap(p,d),d.texture.pmremVersion=p.pmremVersion,t.set(p,d),d.texture;if(d!==void 0)return d.texture;{const R=p.image;return T&&R&&R.height>0||w&&R&&f(R)?(i===null&&(i=new Dr(e)),d=T?i.fromEquirectangular(p):i.fromCubemap(p),d.texture.pmremVersion=p.pmremVersion,t.set(p,d),p.addEventListener("dispose",g),d.texture):null}}}return p}function c(p,v){return v===ni?p.mapping=wn:v===ii&&(p.mapping=gn),p}function f(p){let v=0;const T=6;for(let w=0;w<T;w++)p[w]!==void 0&&v++;return v===T}function h(p){const v=p.target;v.removeEventListener("dispose",h);const T=n.get(v);T!==void 0&&(n.delete(v),T.dispose())}function g(p){const v=p.target;v.removeEventListener("dispose",g);const T=t.get(v);T!==void 0&&(t.delete(v),T.dispose())}function _(){n=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:_}}function Vf(e){const n={};function t(i){if(n[i]!==void 0)return n[i];const r=e.getExtension(i);return n[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&uo("WebGLRenderer: "+i+" extension not supported."),r}}}function kf(e,n,t,i){const r={},a=new WeakMap;function o(_){const p=_.target;p.index!==null&&n.remove(p.index);for(const T in p.attributes)n.remove(p.attributes[T]);p.removeEventListener("dispose",o),delete r[p.id];const v=a.get(p);v&&(n.remove(v),a.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(_,p){return r[p.id]===!0||(p.addEventListener("dispose",o),r[p.id]=!0,t.memory.geometries++),p}function f(_){const p=_.attributes;for(const v in p)n.update(p[v],e.ARRAY_BUFFER)}function h(_){const p=[],v=_.index,T=_.attributes.position;let w=0;if(T===void 0)return;if(v!==null){const R=v.array;w=v.version;for(let C=0,E=R.length;C<E;C+=3){const L=R[C+0],M=R[C+1],D=R[C+2];p.push(L,M,M,D,D,L)}}else{const R=T.array;w=T.version;for(let C=0,E=R.length/3-1;C<E;C+=3){const L=C+0,M=C+1,D=C+2;p.push(L,M,M,D,D,L)}}const d=new(T.count>=65535?ss:cs)(p,1);d.version=w;const l=a.get(_);l&&n.remove(l),a.set(_,d)}function g(_){const p=a.get(_);if(p){const v=_.index;v!==null&&p.version<v.version&&h(_)}else h(_);return a.get(_)}return{get:c,update:f,getWireframeAttribute:g}}function Wf(e,n,t){let i;function r(_){i=_}let a,o;function c(_){a=_.type,o=_.bytesPerElement}function f(_,p){e.drawElements(i,p,a,_*o),t.update(p,i,1)}function h(_,p,v){v!==0&&(e.drawElementsInstanced(i,p,a,_*o,v),t.update(p,i,v))}function g(_,p,v){if(v===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,a,_,0,v);let w=0;for(let d=0;d<v;d++)w+=p[d];t.update(w,i,1)}this.setMode=r,this.setIndex=c,this.render=f,this.renderInstances=h,this.renderMultiDraw=g}function zf(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,o,c){switch(t.calls++,o){case e.TRIANGLES:t.triangles+=c*(a/3);break;case e.LINES:t.lines+=c*(a/2);break;case e.LINE_STRIP:t.lines+=c*(a-1);break;case e.LINE_LOOP:t.lines+=c*a;break;case e.POINTS:t.points+=c*a;break;default:Qe("WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:r,update:i}}function Xf(e,n,t){const i=new WeakMap,r=new xt;function a(o,c,f){const h=o.morphTargetInfluences,g=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,_=g!==void 0?g.length:0;let p=i.get(c);if(p===void 0||p.count!==_){let x=function(){D.dispose(),i.delete(c),c.removeEventListener("dispose",x)};p!==void 0&&p.texture.dispose();const v=c.morphAttributes.position!==void 0,T=c.morphAttributes.normal!==void 0,w=c.morphAttributes.color!==void 0,d=c.morphAttributes.position||[],l=c.morphAttributes.normal||[],R=c.morphAttributes.color||[];let C=0;v===!0&&(C=1),T===!0&&(C=2),w===!0&&(C=3);let E=c.attributes.position.count*C,L=1;E>n.maxTextureSize&&(L=Math.ceil(E/n.maxTextureSize),E=n.maxTextureSize);const M=new Float32Array(E*L*4*_),D=new _a(M,E,L,_);D.type=jt,D.needsUpdate=!0;const m=C*4;for(let O=0;O<_;O++){const I=d[O],G=l[O],j=R[O],Z=E*L*4*O;for(let W=0;W<I.count;W++){const K=W*m;v===!0&&(r.fromBufferAttribute(I,W),M[Z+K+0]=r.x,M[Z+K+1]=r.y,M[Z+K+2]=r.z,M[Z+K+3]=0),T===!0&&(r.fromBufferAttribute(G,W),M[Z+K+4]=r.x,M[Z+K+5]=r.y,M[Z+K+6]=r.z,M[Z+K+7]=0),w===!0&&(r.fromBufferAttribute(j,W),M[Z+K+8]=r.x,M[Z+K+9]=r.y,M[Z+K+10]=r.z,M[Z+K+11]=j.itemSize===4?r.w:1)}}p={count:_,texture:D,size:new vt(E,L)},i.set(c,p),c.addEventListener("dispose",x)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)f.getUniforms().setValue(e,"morphTexture",o.morphTexture,t);else{let v=0;for(let w=0;w<h.length;w++)v+=h[w];const T=c.morphTargetsRelative?1:1-v;f.getUniforms().setValue(e,"morphTargetBaseInfluence",T),f.getUniforms().setValue(e,"morphTargetInfluences",h)}f.getUniforms().setValue(e,"morphTargetsTexture",p.texture,t),f.getUniforms().setValue(e,"morphTargetsTextureSize",p.size)}return{update:a}}function Kf(e,n,t,i,r){let a=new WeakMap;function o(h){const g=r.render.frame,_=h.geometry,p=n.get(h,_);if(a.get(p)!==g&&(n.update(p),a.set(p,g)),h.isInstancedMesh&&(h.hasEventListener("dispose",f)===!1&&h.addEventListener("dispose",f),a.get(h)!==g&&(t.update(h.instanceMatrix,e.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,e.ARRAY_BUFFER),a.set(h,g))),h.isSkinnedMesh){const v=h.skeleton;a.get(v)!==g&&(v.update(),a.set(v,g))}return p}function c(){a=new WeakMap}function f(h){const g=h.target;g.removeEventListener("dispose",f),i.releaseStatesOfObject(g),t.remove(g.instanceMatrix),g.instanceColor!==null&&t.remove(g.instanceColor)}return{update:o,dispose:c}}const qf={[Ra]:"LINEAR_TONE_MAPPING",[Aa]:"REINHARD_TONE_MAPPING",[Ta]:"CINEON_TONE_MAPPING",[Ma]:"ACES_FILMIC_TONE_MAPPING",[xa]:"AGX_TONE_MAPPING",[Ea]:"NEUTRAL_TONE_MAPPING",[Sa]:"CUSTOM_TONE_MAPPING"};function Yf(e,n,t,i,r,a){const o=new Ht(n,t,{type:e,depthBuffer:r,stencilBuffer:a,samples:i?4:0,depthTexture:r?new Pn(n,t):void 0}),c=new Ht(n,t,{type:Jt,depthBuffer:!1,stencilBuffer:!1}),f=new Un;f.setAttribute("position",new Vi([-1,3,0,-1,-1,0,3,-1,0],3)),f.setAttribute("uv",new Vi([0,2,0,0,2,0],2));const h=new oo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),g=new Ct(f,h),_=new Ti(-1,1,1,-1,0,1);let p=null,v=null,T=!1,w,d=null,l=[],R=!1;this.setSize=function(C,E){o.setSize(C,E),c.setSize(C,E);for(let L=0;L<l.length;L++){const M=l[L];M.setSize&&M.setSize(C,E)}},this.setEffects=function(C){l=C,R=l.length>0&&l[0].isRenderPass===!0;const E=o.width,L=o.height;for(let M=0;M<l.length;M++){const D=l[M];D.setSize&&D.setSize(E,L)}},this.begin=function(C,E){if(T||C.toneMapping===Gt&&l.length===0)return!1;if(d=E,E!==null){const L=E.width,M=E.height;(o.width!==L||o.height!==M)&&this.setSize(L,M)}return R===!1&&C.setRenderTarget(o),w=C.toneMapping,C.toneMapping=Gt,!0},this.hasRenderPass=function(){return R},this.end=function(C,E){C.toneMapping=w,T=!0;let L=o,M=c;for(let D=0;D<l.length;D++){const m=l[D];if(m.enabled!==!1&&(m.render(C,M,L,E),m.needsSwap!==!1)){const x=L;L=M,M=x}}if(p!==C.outputColorSpace||v!==C.toneMapping){p=C.outputColorSpace,v=C.toneMapping,h.defines={},Je.getTransfer(p)===je&&(h.defines.SRGB_TRANSFER="");const D=qf[v];D&&(h.defines[D]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=L.texture,C.setRenderTarget(d),C.render(g,_),d=null,T=!1},this.isCompositing=function(){return T},this.dispose=function(){o.depthTexture&&o.depthTexture.dispose(),o.dispose(),c.dispose(),f.dispose(),h.dispose()}}const Ba=new zn,Si=new Pn(1,1),Ga=new _a,Ha=new fs,Va=new va,Or=[],Fr=[],Br=new Float32Array(16),Gr=new Float32Array(9),Hr=new Float32Array(4);function vn(e,n,t){const i=e[0];if(i<=0||i>0)return e;const r=n*t;let a=Or[r];if(a===void 0&&(a=new Float32Array(r),Or[r]=a),n!==0){i.toArray(a,0);for(let o=1,c=0;o!==n;++o)c+=t,e[o].toArray(a,c)}return a}function ut(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function dt(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function Yn(e,n){let t=Fr[n];t===void 0&&(t=new Int32Array(n),Fr[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function Zf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function $f(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ut(t,n))return;e.uniform2fv(this.addr,n),dt(t,n)}}function jf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(ut(t,n))return;e.uniform3fv(this.addr,n),dt(t,n)}}function Qf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ut(t,n))return;e.uniform4fv(this.addr,n),dt(t,n)}}function Jf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ut(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),dt(t,n)}else{if(ut(t,i))return;Hr.set(i),e.uniformMatrix2fv(this.addr,!1,Hr),dt(t,i)}}function eu(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ut(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),dt(t,n)}else{if(ut(t,i))return;Gr.set(i),e.uniformMatrix3fv(this.addr,!1,Gr),dt(t,i)}}function tu(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ut(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),dt(t,n)}else{if(ut(t,i))return;Br.set(i),e.uniformMatrix4fv(this.addr,!1,Br),dt(t,i)}}function nu(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function iu(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ut(t,n))return;e.uniform2iv(this.addr,n),dt(t,n)}}function ru(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(ut(t,n))return;e.uniform3iv(this.addr,n),dt(t,n)}}function au(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ut(t,n))return;e.uniform4iv(this.addr,n),dt(t,n)}}function ou(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function su(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ut(t,n))return;e.uniform2uiv(this.addr,n),dt(t,n)}}function cu(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(ut(t,n))return;e.uniform3uiv(this.addr,n),dt(t,n)}}function lu(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ut(t,n))return;e.uniform4uiv(this.addr,n),dt(t,n)}}function fu(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r);let a;this.type===e.SAMPLER_2D_SHADOW?(Si.compareFunction=t.isReversedDepthBuffer()?Ri:bi,a=Si):a=Ba,t.setTexture2D(n||a,r)}function uu(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(n||Ha,r)}function du(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(n||Va,r)}function pu(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(n||Ga,r)}function hu(e){switch(e){case 5126:return Zf;case 35664:return $f;case 35665:return jf;case 35666:return Qf;case 35674:return Jf;case 35675:return eu;case 35676:return tu;case 5124:case 35670:return nu;case 35667:case 35671:return iu;case 35668:case 35672:return ru;case 35669:case 35673:return au;case 5125:return ou;case 36294:return su;case 36295:return cu;case 36296:return lu;case 35678:case 36198:case 36298:case 36306:case 35682:return fu;case 35679:case 36299:case 36307:return uu;case 35680:case 36300:case 36308:case 36293:return du;case 36289:case 36303:case 36311:case 36292:return pu}}function mu(e,n){e.uniform1fv(this.addr,n)}function _u(e,n){const t=vn(n,this.size,2);e.uniform2fv(this.addr,t)}function gu(e,n){const t=vn(n,this.size,3);e.uniform3fv(this.addr,t)}function vu(e,n){const t=vn(n,this.size,4);e.uniform4fv(this.addr,t)}function Su(e,n){const t=vn(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function Eu(e,n){const t=vn(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function xu(e,n){const t=vn(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function Mu(e,n){e.uniform1iv(this.addr,n)}function Tu(e,n){e.uniform2iv(this.addr,n)}function Au(e,n){e.uniform3iv(this.addr,n)}function Ru(e,n){e.uniform4iv(this.addr,n)}function bu(e,n){e.uniform1uiv(this.addr,n)}function Cu(e,n){e.uniform2uiv(this.addr,n)}function Pu(e,n){e.uniform3uiv(this.addr,n)}function Lu(e,n){e.uniform4uiv(this.addr,n)}function wu(e,n,t){const i=this.cache,r=n.length,a=Yn(t,r);ut(i,a)||(e.uniform1iv(this.addr,a),dt(i,a));let o;this.type===e.SAMPLER_2D_SHADOW?o=Si:o=Ba;for(let c=0;c!==r;++c)t.setTexture2D(n[c]||o,a[c])}function Uu(e,n,t){const i=this.cache,r=n.length,a=Yn(t,r);ut(i,a)||(e.uniform1iv(this.addr,a),dt(i,a));for(let o=0;o!==r;++o)t.setTexture3D(n[o]||Ha,a[o])}function Du(e,n,t){const i=this.cache,r=n.length,a=Yn(t,r);ut(i,a)||(e.uniform1iv(this.addr,a),dt(i,a));for(let o=0;o!==r;++o)t.setTextureCube(n[o]||Va,a[o])}function Iu(e,n,t){const i=this.cache,r=n.length,a=Yn(t,r);ut(i,a)||(e.uniform1iv(this.addr,a),dt(i,a));for(let o=0;o!==r;++o)t.setTexture2DArray(n[o]||Ga,a[o])}function Nu(e){switch(e){case 5126:return mu;case 35664:return _u;case 35665:return gu;case 35666:return vu;case 35674:return Su;case 35675:return Eu;case 35676:return xu;case 5124:case 35670:return Mu;case 35667:case 35671:return Tu;case 35668:case 35672:return Au;case 35669:case 35673:return Ru;case 5125:return bu;case 36294:return Cu;case 36295:return Pu;case 36296:return Lu;case 35678:case 36198:case 36298:case 36306:case 35682:return wu;case 35679:case 36299:case 36307:return Uu;case 35680:case 36300:case 36308:case 36293:return Du;case 36289:case 36303:case 36311:case 36292:return Iu}}class yu{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=hu(t.type)}}class Ou{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Nu(t.type)}}class Fu{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const r=this.seq;for(let a=0,o=r.length;a!==o;++a){const c=r[a];c.setValue(n,t[c.id],i)}}}const li=/(\w+)(\])?(\[|\.)?/g;function Vr(e,n){e.seq.push(n),e.map[n.id]=n}function Bu(e,n,t){const i=e.name,r=i.length;for(li.lastIndex=0;;){const a=li.exec(i),o=li.lastIndex;let c=a[1];const f=a[2]==="]",h=a[3];if(f&&(c=c|0),h===void 0||h==="["&&o+2===r){Vr(t,h===void 0?new yu(c,e,n):new Ou(c,e,n));break}else{let _=t.map[c];_===void 0&&(_=new Fu(c),Vr(t,_)),t=_}}}class Hn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const c=n.getActiveUniform(t,o),f=n.getUniformLocation(t,c.name);Bu(c,f,this)}const r=[],a=[];for(const o of this.seq)o.type===n.SAMPLER_2D_SHADOW||o.type===n.SAMPLER_CUBE_SHADOW||o.type===n.SAMPLER_2D_ARRAY_SHADOW?r.push(o):a.push(o);r.length>0&&(this.seq=r.concat(a))}setValue(n,t,i,r){const a=this.map[t];a!==void 0&&a.setValue(n,i,r)}setOptional(n,t,i){const r=t[i];r!==void 0&&this.setValue(n,i,r)}static upload(n,t,i,r){for(let a=0,o=t.length;a!==o;++a){const c=t[a],f=i[c.id];f.needsUpdate!==!1&&c.setValue(n,f.value,r)}}static seqWithValue(n,t){const i=[];for(let r=0,a=n.length;r!==a;++r){const o=n[r];o.id in t&&i.push(o)}return i}}function kr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const Gu=37297;let Hu=0;function Vu(e,n){const t=e.split(`
`),i=[],r=Math.max(n-6,0),a=Math.min(n+6,t.length);for(let o=r;o<a;o++){const c=o+1;i.push(`${c===n?">":" "} ${c}: ${t[o]}`)}return i.join(`
`)}const Wr=new Oe;function ku(e){Je._getMatrix(Wr,Je.workingColorSpace,e);const n=`mat3( ${Wr.elements.map(t=>t.toFixed(4))} )`;switch(Je.getTransfer(e)){case ba:return[n,"LinearTransferOETF"];case je:return[n,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function zr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),a=(e.getShaderInfoLog(n)||"").trim();if(i&&a==="")return"";const o=/ERROR: 0:(\d+)/.exec(a);if(o){const c=parseInt(o[1]);return t.toUpperCase()+`

`+a+`

`+Vu(e.getShaderSource(n),c)}else return a}function Wu(e,n){const t=ku(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const zu={[Ra]:"Linear",[Aa]:"Reinhard",[Ta]:"Cineon",[Ma]:"ACESFilmic",[xa]:"AgX",[Ea]:"Neutral",[Sa]:"Custom"};function Xu(e,n){const t=zu[n];return t===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",n),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const yn=new Ce;function Ku(){Je.getLuminanceCoefficients(yn);const e=yn.x.toFixed(4),n=yn.y.toFixed(4),t=yn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function qu(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rn).join(`
`)}function Yu(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function Zu(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const a=e.getActiveAttrib(n,r),o=a.name;let c=1;a.type===e.FLOAT_MAT2&&(c=2),a.type===e.FLOAT_MAT3&&(c=3),a.type===e.FLOAT_MAT4&&(c=4),t[o]={type:a.type,location:e.getAttribLocation(n,o),locationSize:c}}return t}function Rn(e){return e!==""}function Xr(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows)}function Kr(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const $u=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ei(e){return e.replace($u,Qu)}const ju=new Map;function Qu(e,n){let t=Ue[n];if(t===void 0){const i=ju.get(n);if(i!==void 0)t=Ue[i],Ve('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',n,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+n+">")}return Ei(t)}const Ju=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function qr(e){return e.replace(Ju,ed)}function ed(e,n,t,i){let r="";for(let a=parseInt(n);a<parseInt(t);a++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return r}function Yr(e){let n=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}const td={[Fn]:"SHADOWMAP_TYPE_PCF",[An]:"SHADOWMAP_TYPE_VSM"};function nd(e){return td[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const id={[wn]:"ENVMAP_TYPE_CUBE",[gn]:"ENVMAP_TYPE_CUBE",[Kn]:"ENVMAP_TYPE_CUBE_UV"};function rd(e){return e.envMap===!1?"ENVMAP_TYPE_CUBE":id[e.envMapMode]||"ENVMAP_TYPE_CUBE"}const ad={[gn]:"ENVMAP_MODE_REFRACTION"};function od(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":ad[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}const sd={[hs]:"ENVMAP_BLENDING_MULTIPLY",[ps]:"ENVMAP_BLENDING_MIX",[ds]:"ENVMAP_BLENDING_ADD"};function cd(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":sd[e.combine]||"ENVMAP_BLENDING_NONE"}function ld(e){const n=e.envMapCubeUVHeight;if(n===null)return null;const t=Math.log2(n)-2,i=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function fd(e,n,t,i){const r=e.getContext(),a=t.defines;let o=t.vertexShader,c=t.fragmentShader;const f=nd(t),h=rd(t),g=od(t),_=cd(t),p=ld(t),v=qu(t),T=Yu(a),w=r.createProgram();let d,l,R=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,T].filter(Rn).join(`
`),d.length>0&&(d+=`
`),l=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,T].filter(Rn).join(`
`),l.length>0&&(l+=`
`)):(d=[Yr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,T,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+g:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+f:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rn).join(`
`),l=[Yr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,T,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+g:"",t.envMap?"#define "+_:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+f:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Gt?"#define TONE_MAPPING":"",t.toneMapping!==Gt?Ue.tonemapping_pars_fragment:"",t.toneMapping!==Gt?Xu("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ue.colorspace_pars_fragment,Wu("linearToOutputTexel",t.outputColorSpace),Ku(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rn).join(`
`)),o=Ei(o),o=Xr(o,t),o=Kr(o,t),c=Ei(c),c=Xr(c,t),c=Kr(c,t),o=qr(o),c=qr(c),t.isRawShaderMaterial!==!0&&(R=`#version 300 es
`,d=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,l=["#define varying in",t.glslVersion===Rr?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Rr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+l);const C=R+d+o,E=R+l+c,L=kr(r,r.VERTEX_SHADER,C),M=kr(r,r.FRAGMENT_SHADER,E);r.attachShader(w,L),r.attachShader(w,M),t.index0AttributeName!==void 0?r.bindAttribLocation(w,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(w,0,"position"),r.linkProgram(w);function D(I){if(e.debug.checkShaderErrors){const G=r.getProgramInfoLog(w)||"",j=r.getShaderInfoLog(L)||"",Z=r.getShaderInfoLog(M)||"",W=G.trim(),K=j.trim(),k=Z.trim();let $=!0,le=!0;if(r.getProgramParameter(w,r.LINK_STATUS)===!1)if($=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(r,w,L,M);else{const ge=zr(r,L,"vertex"),ve=zr(r,M,"fragment");Qe("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(w,r.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+W+`
`+ge+`
`+ve)}else W!==""?Ve("WebGLProgram: Program Info Log:",W):(K===""||k==="")&&(le=!1);le&&(I.diagnostics={runnable:$,programLog:W,vertexShader:{log:K,prefix:d},fragmentShader:{log:k,prefix:l}})}r.deleteShader(L),r.deleteShader(M),m=new Hn(r,w),x=Zu(r,w)}let m;this.getUniforms=function(){return m===void 0&&D(this),m};let x;this.getAttributes=function(){return x===void 0&&D(this),x};let O=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return O===!1&&(O=r.getProgramParameter(w,Gu)),O},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(w),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Hu++,this.cacheKey=n,this.usedTimes=1,this.program=w,this.vertexShader=L,this.fragmentShader=M,this}let ud=0;class dd{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n,t,i){const r=this._getShaderCacheForMaterial(n);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderStage(n){return this._getShaderStage(n.vertexShader)}getFragmentShaderStage(n){return this._getShaderStage(n.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new pd(n),t.set(n,i)),i}}class pd{constructor(n){this.id=ud++,this.code=n,this.usedTimes=0}}function hd(e){return e===_n||e===hi||e===mi}function md(e,n,t,i,r,a){const o=new ls,c=new dd,f=new Set,h=[],g=new Map,_=i.logarithmicDepthBuffer;let p=i.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function T(m){return f.add(m),m===0?"uv":`uv${m}`}function w(m,x,O,I,G,j){const Z=I.fog,W=G.geometry,K=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?I.environment:null,k=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,$=n.get(m.envMap||K,k),le=$&&$.mapping===Kn?$.image.height:null,ge=v[m.type];m.precision!==null&&(p=i.getMaxPrecision(m.precision),p!==m.precision&&Ve("WebGLProgram.getParameters:",m.precision,"not supported, using",p,"instead."));const ve=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,xe=ve!==void 0?ve.length:0;let Ye=0;W.morphAttributes.position!==void 0&&(Ye=1),W.morphAttributes.normal!==void 0&&(Ye=2),W.morphAttributes.color!==void 0&&(Ye=3);let st,We,q,te;if(ge){const he=Ot[ge];st=he.vertexShader,We=he.fragmentShader}else{st=m.vertexShader,We=m.fragmentShader;const he=c.getVertexShaderStage(m),tt=c.getFragmentShaderStage(m);c.update(m,he,tt),q=he.id,te=tt.id}const Q=e.getRenderTarget(),be=e.state.buffers.depth.getReversed(),Pe=G.isInstancedMesh===!0,Ae=G.isBatchedMesh===!0,it=!!m.map,ye=!!m.matcap,Xe=!!$,Ge=!!m.aoMap,Fe=!!m.lightMap,ct=!!m.bumpMap&&m.wireframe===!1,ft=!!m.normalMap,pt=!!m.displacementMap,ht=!!m.emissiveMap,et=!!m.metalnessMap,lt=!!m.roughnessMap,b=m.anisotropy>0,St=m.clearcoat>0,ke=m.dispersion>0,S=m.iridescence>0,s=m.sheen>0,U=m.transmission>0,F=b&&!!m.anisotropyMap,H=St&&!!m.clearcoatMap,J=St&&!!m.clearcoatNormalMap,ne=St&&!!m.clearcoatRoughnessMap,V=S&&!!m.iridescenceMap,X=S&&!!m.iridescenceThicknessMap,ie=s&&!!m.sheenColorMap,Se=s&&!!m.sheenRoughnessMap,oe=!!m.specularMap,re=!!m.specularColorMap,Te=!!m.specularIntensityMap,Re=U&&!!m.transmissionMap,Le=U&&!!m.thicknessMap,A=!!m.gradientMap,ee=!!m.alphaMap,z=m.alphaTest>0,ae=!!m.alphaHash,ue=!!m.extensions;let Y=Gt;m.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Y=e.toneMapping);const _e={shaderID:ge,shaderType:m.type,shaderName:m.name,vertexShader:st,fragmentShader:We,defines:m.defines,customVertexShaderID:q,customFragmentShaderID:te,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:p,batching:Ae,batchingColor:Ae&&G._colorsTexture!==null,instancing:Pe,instancingColor:Pe&&G.instanceColor!==null,instancingMorph:Pe&&G.morphTexture!==null,outputColorSpace:Q===null?e.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Je.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:it,matcap:ye,envMap:Xe,envMapMode:Xe&&$.mapping,envMapCubeUVHeight:le,aoMap:Ge,lightMap:Fe,bumpMap:ct,normalMap:ft,displacementMap:pt,emissiveMap:ht,normalMapObjectSpace:ft&&m.normalMapType===as,normalMapTangentSpace:ft&&m.normalMapType===Tr,packedNormalMap:ft&&m.normalMapType===Tr&&hd(m.normalMap.format),metalnessMap:et,roughnessMap:lt,anisotropy:b,anisotropyMap:F,clearcoat:St,clearcoatMap:H,clearcoatNormalMap:J,clearcoatRoughnessMap:ne,dispersion:ke,iridescence:S,iridescenceMap:V,iridescenceThicknessMap:X,sheen:s,sheenColorMap:ie,sheenRoughnessMap:Se,specularMap:oe,specularColorMap:re,specularIntensityMap:Te,transmission:U,transmissionMap:Re,thicknessMap:Le,gradientMap:A,opaque:m.transparent===!1&&m.blending===Bn&&m.alphaToCoverage===!1,alphaMap:ee,alphaTest:z,alphaHash:ae,combine:m.combine,mapUv:it&&T(m.map.channel),aoMapUv:Ge&&T(m.aoMap.channel),lightMapUv:Fe&&T(m.lightMap.channel),bumpMapUv:ct&&T(m.bumpMap.channel),normalMapUv:ft&&T(m.normalMap.channel),displacementMapUv:pt&&T(m.displacementMap.channel),emissiveMapUv:ht&&T(m.emissiveMap.channel),metalnessMapUv:et&&T(m.metalnessMap.channel),roughnessMapUv:lt&&T(m.roughnessMap.channel),anisotropyMapUv:F&&T(m.anisotropyMap.channel),clearcoatMapUv:H&&T(m.clearcoatMap.channel),clearcoatNormalMapUv:J&&T(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&T(m.clearcoatRoughnessMap.channel),iridescenceMapUv:V&&T(m.iridescenceMap.channel),iridescenceThicknessMapUv:X&&T(m.iridescenceThicknessMap.channel),sheenColorMapUv:ie&&T(m.sheenColorMap.channel),sheenRoughnessMapUv:Se&&T(m.sheenRoughnessMap.channel),specularMapUv:oe&&T(m.specularMap.channel),specularColorMapUv:re&&T(m.specularColorMap.channel),specularIntensityMapUv:Te&&T(m.specularIntensityMap.channel),transmissionMapUv:Re&&T(m.transmissionMap.channel),thicknessMapUv:Le&&T(m.thicknessMap.channel),alphaMapUv:ee&&T(m.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(ft||b),vertexNormals:!!W.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:G.isPoints===!0&&!!W.attributes.uv&&(it||ee),fog:!!Z,useFog:m.fog===!0,fogExp2:!!Z&&Z.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||W.attributes.normal===void 0&&ft===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:_,reversedDepthBuffer:be,skinning:G.isSkinnedMesh===!0,hasPositionAttribute:W.attributes.position!==void 0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Ye,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numLightProbeGrids:j.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:m.dithering,shadowMapEnabled:e.shadowMap.enabled&&O.length>0,shadowMapType:e.shadowMap.type,toneMapping:Y,decodeVideoTexture:it&&m.map.isVideoTexture===!0&&Je.getTransfer(m.map.colorSpace)===je,decodeVideoTextureEmissive:ht&&m.emissiveMap.isVideoTexture===!0&&Je.getTransfer(m.emissiveMap.colorSpace)===je,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Bt,flipSided:m.side===Tt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:ue&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ue&&m.extensions.multiDraw===!0||Ae)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return _e.vertexUv1s=f.has(1),_e.vertexUv2s=f.has(2),_e.vertexUv3s=f.has(3),f.clear(),_e}function d(m){const x=[];if(m.shaderID?x.push(m.shaderID):(x.push(m.customVertexShaderID),x.push(m.customFragmentShaderID)),m.defines!==void 0)for(const O in m.defines)x.push(O),x.push(m.defines[O]);return m.isRawShaderMaterial===!1&&(l(x,m),R(x,m),x.push(e.outputColorSpace)),x.push(m.customProgramCacheKey),x.join()}function l(m,x){m.push(x.precision),m.push(x.outputColorSpace),m.push(x.envMapMode),m.push(x.envMapCubeUVHeight),m.push(x.mapUv),m.push(x.alphaMapUv),m.push(x.lightMapUv),m.push(x.aoMapUv),m.push(x.bumpMapUv),m.push(x.normalMapUv),m.push(x.displacementMapUv),m.push(x.emissiveMapUv),m.push(x.metalnessMapUv),m.push(x.roughnessMapUv),m.push(x.anisotropyMapUv),m.push(x.clearcoatMapUv),m.push(x.clearcoatNormalMapUv),m.push(x.clearcoatRoughnessMapUv),m.push(x.iridescenceMapUv),m.push(x.iridescenceThicknessMapUv),m.push(x.sheenColorMapUv),m.push(x.sheenRoughnessMapUv),m.push(x.specularMapUv),m.push(x.specularColorMapUv),m.push(x.specularIntensityMapUv),m.push(x.transmissionMapUv),m.push(x.thicknessMapUv),m.push(x.combine),m.push(x.fogExp2),m.push(x.sizeAttenuation),m.push(x.morphTargetsCount),m.push(x.morphAttributeCount),m.push(x.numDirLights),m.push(x.numPointLights),m.push(x.numSpotLights),m.push(x.numSpotLightMaps),m.push(x.numHemiLights),m.push(x.numRectAreaLights),m.push(x.numDirLightShadows),m.push(x.numPointLightShadows),m.push(x.numSpotLightShadows),m.push(x.numSpotLightShadowsWithMaps),m.push(x.numLightProbes),m.push(x.shadowMapType),m.push(x.toneMapping),m.push(x.numClippingPlanes),m.push(x.numClipIntersection),m.push(x.depthPacking)}function R(m,x){o.disableAll(),x.instancing&&o.enable(0),x.instancingColor&&o.enable(1),x.instancingMorph&&o.enable(2),x.matcap&&o.enable(3),x.envMap&&o.enable(4),x.normalMapObjectSpace&&o.enable(5),x.normalMapTangentSpace&&o.enable(6),x.clearcoat&&o.enable(7),x.iridescence&&o.enable(8),x.alphaTest&&o.enable(9),x.vertexColors&&o.enable(10),x.vertexAlphas&&o.enable(11),x.vertexUv1s&&o.enable(12),x.vertexUv2s&&o.enable(13),x.vertexUv3s&&o.enable(14),x.vertexTangents&&o.enable(15),x.anisotropy&&o.enable(16),x.alphaHash&&o.enable(17),x.batching&&o.enable(18),x.dispersion&&o.enable(19),x.batchingColor&&o.enable(20),x.gradientMap&&o.enable(21),x.packedNormalMap&&o.enable(22),x.vertexNormals&&o.enable(23),m.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reversedDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),x.numLightProbeGrids>0&&o.enable(22),x.hasPositionAttribute&&o.enable(23),m.push(o.mask)}function C(m){const x=v[m.type];let O;if(x){const I=Ot[x];O=rs.clone(I.uniforms)}else O=m.uniforms;return O}function E(m,x){let O=g.get(x);return O!==void 0?++O.usedTimes:(O=new fd(e,x,m,r),h.push(O),g.set(x,O)),O}function L(m){if(--m.usedTimes===0){const x=h.indexOf(m);h[x]=h[h.length-1],h.pop(),g.delete(m.cacheKey),m.destroy()}}function M(m){c.remove(m)}function D(){c.dispose()}return{getParameters:w,getProgramCacheKey:d,getUniforms:C,acquireProgram:E,releaseProgram:L,releaseShaderCache:M,programs:h,dispose:D}}function _d(){let e=new WeakMap;function n(o){return e.has(o)}function t(o){let c=e.get(o);return c===void 0&&(c={},e.set(o,c)),c}function i(o){e.delete(o)}function r(o,c,f){e.get(o)[c]=f}function a(){e=new WeakMap}return{has:n,get:t,remove:i,update:r,dispose:a}}function gd(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.materialVariant!==n.materialVariant?e.materialVariant-n.materialVariant:e.z!==n.z?e.z-n.z:e.id-n.id}function Zr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function $r(){const e=[];let n=0;const t=[],i=[],r=[];function a(){n=0,t.length=0,i.length=0,r.length=0}function o(p){let v=0;return p.isInstancedMesh&&(v+=2),p.isSkinnedMesh&&(v+=1),v}function c(p,v,T,w,d,l){let R=e[n];return R===void 0?(R={id:p.id,object:p,geometry:v,material:T,materialVariant:o(p),groupOrder:w,renderOrder:p.renderOrder,z:d,group:l},e[n]=R):(R.id=p.id,R.object=p,R.geometry=v,R.material=T,R.materialVariant=o(p),R.groupOrder=w,R.renderOrder=p.renderOrder,R.z=d,R.group=l),n++,R}function f(p,v,T,w,d,l){const R=c(p,v,T,w,d,l);T.transmission>0?i.push(R):T.transparent===!0?r.push(R):t.push(R)}function h(p,v,T,w,d,l){const R=c(p,v,T,w,d,l);T.transmission>0?i.unshift(R):T.transparent===!0?r.unshift(R):t.unshift(R)}function g(p,v,T){t.length>1&&t.sort(p||gd),i.length>1&&i.sort(v||Zr),r.length>1&&r.sort(v||Zr),T&&(t.reverse(),i.reverse(),r.reverse())}function _(){for(let p=n,v=e.length;p<v;p++){const T=e[p];if(T.id===null)break;T.id=null,T.object=null,T.geometry=null,T.material=null,T.group=null}}return{opaque:t,transmissive:i,transparent:r,init:a,push:f,unshift:h,finish:_,sort:g}}function vd(){let e=new WeakMap;function n(i,r){const a=e.get(i);let o;return a===void 0?(o=new $r,e.set(i,[o])):r>=a.length?(o=new $r,a.push(o)):o=a[r],o}function t(){e=new WeakMap}return{get:n,dispose:t}}function Sd(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={direction:new Ce,color:new He};break;case"SpotLight":t={position:new Ce,direction:new Ce,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Ce,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Ce,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new Ce,halfWidth:new Ce,halfHeight:new Ce};break}return e[n.id]=t,t}}}function Ed(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let xd=0;function Md(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function Td(e){const n=new Sd,t=Ed(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)i.probe.push(new Ce);const r=new Ce,a=new Vt,o=new Vt;function c(h){let g=0,_=0,p=0;for(let x=0;x<9;x++)i.probe[x].set(0,0,0);let v=0,T=0,w=0,d=0,l=0,R=0,C=0,E=0,L=0,M=0,D=0;h.sort(Md);for(let x=0,O=h.length;x<O;x++){const I=h[x],G=I.color,j=I.intensity,Z=I.distance;let W=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===_n?W=I.shadow.map.texture:W=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)g+=G.r*j,_+=G.g*j,p+=G.b*j;else if(I.isLightProbe){for(let K=0;K<9;K++)i.probe[K].addScaledVector(I.sh.coefficients[K],j);D++}else if(I.isDirectionalLight){const K=n.get(I);if(K.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const k=I.shadow,$=t.get(I);$.shadowIntensity=k.intensity,$.shadowBias=k.bias,$.shadowNormalBias=k.normalBias,$.shadowRadius=k.radius,$.shadowMapSize=k.mapSize,i.directionalShadow[v]=$,i.directionalShadowMap[v]=W,i.directionalShadowMatrix[v]=I.shadow.matrix,R++}i.directional[v]=K,v++}else if(I.isSpotLight){const K=n.get(I);K.position.setFromMatrixPosition(I.matrixWorld),K.color.copy(G).multiplyScalar(j),K.distance=Z,K.coneCos=Math.cos(I.angle),K.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),K.decay=I.decay,i.spot[w]=K;const k=I.shadow;if(I.map&&(i.spotLightMap[L]=I.map,L++,k.updateMatrices(I),I.castShadow&&M++),i.spotLightMatrix[w]=k.matrix,I.castShadow){const $=t.get(I);$.shadowIntensity=k.intensity,$.shadowBias=k.bias,$.shadowNormalBias=k.normalBias,$.shadowRadius=k.radius,$.shadowMapSize=k.mapSize,i.spotShadow[w]=$,i.spotShadowMap[w]=W,E++}w++}else if(I.isRectAreaLight){const K=n.get(I);K.color.copy(G).multiplyScalar(j),K.halfWidth.set(I.width*.5,0,0),K.halfHeight.set(0,I.height*.5,0),i.rectArea[d]=K,d++}else if(I.isPointLight){const K=n.get(I);if(K.color.copy(I.color).multiplyScalar(I.intensity),K.distance=I.distance,K.decay=I.decay,I.castShadow){const k=I.shadow,$=t.get(I);$.shadowIntensity=k.intensity,$.shadowBias=k.bias,$.shadowNormalBias=k.normalBias,$.shadowRadius=k.radius,$.shadowMapSize=k.mapSize,$.shadowCameraNear=k.camera.near,$.shadowCameraFar=k.camera.far,i.pointShadow[T]=$,i.pointShadowMap[T]=W,i.pointShadowMatrix[T]=I.shadow.matrix,C++}i.point[T]=K,T++}else if(I.isHemisphereLight){const K=n.get(I);K.skyColor.copy(I.color).multiplyScalar(j),K.groundColor.copy(I.groundColor).multiplyScalar(j),i.hemi[l]=K,l++}}d>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=se.LTC_FLOAT_1,i.rectAreaLTC2=se.LTC_FLOAT_2):(i.rectAreaLTC1=se.LTC_HALF_1,i.rectAreaLTC2=se.LTC_HALF_2)),i.ambient[0]=g,i.ambient[1]=_,i.ambient[2]=p;const m=i.hash;(m.directionalLength!==v||m.pointLength!==T||m.spotLength!==w||m.rectAreaLength!==d||m.hemiLength!==l||m.numDirectionalShadows!==R||m.numPointShadows!==C||m.numSpotShadows!==E||m.numSpotMaps!==L||m.numLightProbes!==D)&&(i.directional.length=v,i.spot.length=w,i.rectArea.length=d,i.point.length=T,i.hemi.length=l,i.directionalShadow.length=R,i.directionalShadowMap.length=R,i.pointShadow.length=C,i.pointShadowMap.length=C,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=R,i.pointShadowMatrix.length=C,i.spotLightMatrix.length=E+L-M,i.spotLightMap.length=L,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=D,m.directionalLength=v,m.pointLength=T,m.spotLength=w,m.rectAreaLength=d,m.hemiLength=l,m.numDirectionalShadows=R,m.numPointShadows=C,m.numSpotShadows=E,m.numSpotMaps=L,m.numLightProbes=D,i.version=xd++)}function f(h,g){let _=0,p=0,v=0,T=0,w=0;const d=g.matrixWorldInverse;for(let l=0,R=h.length;l<R;l++){const C=h[l];if(C.isDirectionalLight){const E=i.directional[_];E.direction.setFromMatrixPosition(C.matrixWorld),r.setFromMatrixPosition(C.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(d),_++}else if(C.isSpotLight){const E=i.spot[v];E.position.setFromMatrixPosition(C.matrixWorld),E.position.applyMatrix4(d),E.direction.setFromMatrixPosition(C.matrixWorld),r.setFromMatrixPosition(C.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(d),v++}else if(C.isRectAreaLight){const E=i.rectArea[T];E.position.setFromMatrixPosition(C.matrixWorld),E.position.applyMatrix4(d),o.identity(),a.copy(C.matrixWorld),a.premultiply(d),o.extractRotation(a),E.halfWidth.set(C.width*.5,0,0),E.halfHeight.set(0,C.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),T++}else if(C.isPointLight){const E=i.point[p];E.position.setFromMatrixPosition(C.matrixWorld),E.position.applyMatrix4(d),p++}else if(C.isHemisphereLight){const E=i.hemi[w];E.direction.setFromMatrixPosition(C.matrixWorld),E.direction.transformDirection(d),w++}}}return{setup:c,setupView:f,state:i}}function jr(e){const n=new Td(e),t=[],i=[],r=[];function a(p){_.camera=p,t.length=0,i.length=0,r.length=0}function o(p){t.push(p)}function c(p){i.push(p)}function f(p){r.push(p)}function h(){n.setup(t)}function g(p){n.setupView(t,p)}const _={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:n,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:_,setupLights:h,setupLightsView:g,pushLight:o,pushShadow:c,pushLightProbeGrid:f}}function Ad(e){let n=new WeakMap;function t(r,a=0){const o=n.get(r);let c;return o===void 0?(c=new jr(e),n.set(r,[c])):a>=o.length?(c=new jr(e),o.push(c)):c=o[a],c}function i(){n=new WeakMap}return{get:t,dispose:i}}const Rd=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,bd=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Cd=[new Ce(1,0,0),new Ce(-1,0,0),new Ce(0,1,0),new Ce(0,-1,0),new Ce(0,0,1),new Ce(0,0,-1)],Pd=[new Ce(0,-1,0),new Ce(0,-1,0),new Ce(0,0,1),new Ce(0,0,-1),new Ce(0,-1,0),new Ce(0,-1,0)],Qr=new Vt,xn=new Ce,fi=new Ce;function Ld(e,n,t){let i=new aa;const r=new vt,a=new vt,o=new xt,c=new Fo,f=new Bo,h={},g=t.maxTextureSize,_={[hn]:Tt,[Tt]:hn,[Bt]:Bt},p=new Xt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new vt},radius:{value:4}},vertexShader:Rd,fragmentShader:bd}),v=p.clone();v.defines.HORIZONTAL_PASS=1;const T=new Un;T.setAttribute("position",new an(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const w=new Ct(T,p),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fn;let l=this.type;this.render=function(M,D,m){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||M.length===0)return;this.type===Go&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=Fn);const x=e.getRenderTarget(),O=e.getActiveCubeFace(),I=e.getActiveMipmapLevel(),G=e.state;G.setBlending(zt),G.buffers.depth.getReversed()===!0?G.buffers.color.setClear(0,0,0,0):G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const j=l!==this.type;j&&D.traverse(function(Z){Z.material&&(Array.isArray(Z.material)?Z.material.forEach(W=>W.needsUpdate=!0):Z.material.needsUpdate=!0)});for(let Z=0,W=M.length;Z<W;Z++){const K=M[Z],k=K.shadow;if(k===void 0){Ve("WebGLShadowMap:",K,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;r.copy(k.mapSize);const $=k.getFrameExtents();r.multiply($),a.copy(k.mapSize),(r.x>g||r.y>g)&&(r.x>g&&(a.x=Math.floor(g/$.x),r.x=a.x*$.x,k.mapSize.x=a.x),r.y>g&&(a.y=Math.floor(g/$.y),r.y=a.y*$.y,k.mapSize.y=a.y));const le=e.state.buffers.depth.getReversed();if(k.camera._reversedDepth=le,k.map===null||j===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===An){if(K.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new Ht(r.x,r.y,{format:_n,type:Jt,minFilter:gt,magFilter:gt,generateMipmaps:!1}),k.map.texture.name=K.name+".shadowMap",k.map.depthTexture=new Pn(r.x,r.y,jt),k.map.depthTexture.name=K.name+".shadowMapDepth",k.map.depthTexture.format=mn,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Wt,k.map.depthTexture.magFilter=Wt}else K.isPointLight?(k.map=new Fa(r.x),k.map.depthTexture=new Ho(r.x,sn)):(k.map=new Ht(r.x,r.y),k.map.depthTexture=new Pn(r.x,r.y,sn)),k.map.depthTexture.name=K.name+".shadowMap",k.map.depthTexture.format=mn,this.type===Fn?(k.map.depthTexture.compareFunction=le?Ri:bi,k.map.depthTexture.minFilter=gt,k.map.depthTexture.magFilter=gt):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Wt,k.map.depthTexture.magFilter=Wt);k.camera.updateProjectionMatrix()}const ge=k.map.isWebGLCubeRenderTarget?6:1;for(let ve=0;ve<ge;ve++){if(k.map.isWebGLCubeRenderTarget)e.setRenderTarget(k.map,ve),e.clear();else{ve===0&&(e.setRenderTarget(k.map),e.clear());const xe=k.getViewport(ve);o.set(a.x*xe.x,a.y*xe.y,a.x*xe.z,a.y*xe.w),G.viewport(o)}if(K.isPointLight){const xe=k.camera,Ye=k.matrix,st=K.distance||xe.far;st!==xe.far&&(xe.far=st,xe.updateProjectionMatrix()),xn.setFromMatrixPosition(K.matrixWorld),xe.position.copy(xn),fi.copy(xe.position),fi.add(Cd[ve]),xe.up.copy(Pd[ve]),xe.lookAt(fi),xe.updateMatrixWorld(),Ye.makeTranslation(-xn.x,-xn.y,-xn.z),Qr.multiplyMatrices(xe.projectionMatrix,xe.matrixWorldInverse),k._frustum.setFromProjectionMatrix(Qr,xe.coordinateSystem,xe.reversedDepth)}else k.updateMatrices(K);i=k.getFrustum(),E(D,m,k.camera,K,this.type)}k.isPointLightShadow!==!0&&this.type===An&&R(k,m),k.needsUpdate=!1}l=this.type,d.needsUpdate=!1,e.setRenderTarget(x,O,I)};function R(M,D){const m=n.update(w);p.defines.VSM_SAMPLES!==M.blurSamples&&(p.defines.VSM_SAMPLES=M.blurSamples,v.defines.VSM_SAMPLES=M.blurSamples,p.needsUpdate=!0,v.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Ht(r.x,r.y,{format:_n,type:Jt})),p.uniforms.shadow_pass.value=M.map.depthTexture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,e.setRenderTarget(M.mapPass),e.clear(),e.renderBufferDirect(D,null,m,p,w,null),v.uniforms.shadow_pass.value=M.mapPass.texture,v.uniforms.resolution.value=M.mapSize,v.uniforms.radius.value=M.radius,e.setRenderTarget(M.map),e.clear(),e.renderBufferDirect(D,null,m,v,w,null)}function C(M,D,m,x){let O=null;const I=m.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(I!==void 0)O=I;else if(O=m.isPointLight===!0?f:c,e.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0||D.alphaToCoverage===!0){const G=O.uuid,j=D.uuid;let Z=h[G];Z===void 0&&(Z={},h[G]=Z);let W=Z[j];W===void 0&&(W=O.clone(),Z[j]=W,D.addEventListener("dispose",L)),O=W}if(O.visible=D.visible,O.wireframe=D.wireframe,x===An?O.side=D.shadowSide!==null?D.shadowSide:D.side:O.side=D.shadowSide!==null?D.shadowSide:_[D.side],O.alphaMap=D.alphaMap,O.alphaTest=D.alphaToCoverage===!0?.5:D.alphaTest,O.map=D.map,O.clipShadows=D.clipShadows,O.clippingPlanes=D.clippingPlanes,O.clipIntersection=D.clipIntersection,O.displacementMap=D.displacementMap,O.displacementScale=D.displacementScale,O.displacementBias=D.displacementBias,O.wireframeLinewidth=D.wireframeLinewidth,O.linewidth=D.linewidth,m.isPointLight===!0&&O.isMeshDistanceMaterial===!0){const G=e.properties.get(O);G.light=m}return O}function E(M,D,m,x,O){if(M.visible===!1)return;if(M.layers.test(D.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&O===An)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(m.matrixWorldInverse,M.matrixWorld);const j=n.update(M),Z=M.material;if(Array.isArray(Z)){const W=j.groups;for(let K=0,k=W.length;K<k;K++){const $=W[K],le=Z[$.materialIndex];if(le&&le.visible){const ge=C(M,le,x,O);M.onBeforeShadow(e,M,D,m,j,ge,$),e.renderBufferDirect(m,null,j,ge,M,$),M.onAfterShadow(e,M,D,m,j,ge,$)}}}else if(Z.visible){const W=C(M,Z,x,O);M.onBeforeShadow(e,M,D,m,j,W,null),e.renderBufferDirect(m,null,j,W,M,null),M.onAfterShadow(e,M,D,m,j,W,null)}}const G=M.children;for(let j=0,Z=G.length;j<Z;j++)E(G[j],D,m,x,O)}function L(M){M.target.removeEventListener("dispose",L);for(const m in h){const x=h[m],O=M.target.uuid;O in x&&(x[O].dispose(),delete x[O])}}}function wd(e,n){function t(){let A=!1;const ee=new xt;let z=null;const ae=new xt(0,0,0,0);return{setMask:function(ue){z!==ue&&!A&&(e.colorMask(ue,ue,ue,ue),z=ue)},setLocked:function(ue){A=ue},setClear:function(ue,Y,_e,he,tt){tt===!0&&(ue*=he,Y*=he,_e*=he),ee.set(ue,Y,_e,he),ae.equals(ee)===!1&&(e.clearColor(ue,Y,_e,he),ae.copy(ee))},reset:function(){A=!1,z=null,ae.set(-1,0,0,0)}}}function i(){let A=!1,ee=!1,z=null,ae=null,ue=null;return{setReversed:function(Y){if(ee!==Y){const _e=n.get("EXT_clip_control");Y?_e.clipControlEXT(_e.LOWER_LEFT_EXT,_e.ZERO_TO_ONE_EXT):_e.clipControlEXT(_e.LOWER_LEFT_EXT,_e.NEGATIVE_ONE_TO_ONE_EXT),ee=Y;const he=ue;ue=null,this.setClear(he)}},getReversed:function(){return ee},setTest:function(Y){Y?Q(e.DEPTH_TEST):be(e.DEPTH_TEST)},setMask:function(Y){z!==Y&&!A&&(e.depthMask(Y),z=Y)},setFunc:function(Y){if(ee&&(Y=ms[Y]),ae!==Y){switch(Y){case es:e.depthFunc(e.NEVER);break;case Jo:e.depthFunc(e.ALWAYS);break;case Qo:e.depthFunc(e.LESS);break;case ki:e.depthFunc(e.LEQUAL);break;case jo:e.depthFunc(e.EQUAL);break;case $o:e.depthFunc(e.GEQUAL);break;case Zo:e.depthFunc(e.GREATER);break;case Yo:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}ae=Y}},setLocked:function(Y){A=Y},setClear:function(Y){ue!==Y&&(ue=Y,ee&&(Y=1-Y),e.clearDepth(Y))},reset:function(){A=!1,z=null,ae=null,ue=null,ee=!1}}}function r(){let A=!1,ee=null,z=null,ae=null,ue=null,Y=null,_e=null,he=null,tt=null;return{setTest:function(Ze){A||(Ze?Q(e.STENCIL_TEST):be(e.STENCIL_TEST))},setMask:function(Ze){ee!==Ze&&!A&&(e.stencilMask(Ze),ee=Ze)},setFunc:function(Ze,wt,Ut){(z!==Ze||ae!==wt||ue!==Ut)&&(e.stencilFunc(Ze,wt,Ut),z=Ze,ae=wt,ue=Ut)},setOp:function(Ze,wt,Ut){(Y!==Ze||_e!==wt||he!==Ut)&&(e.stencilOp(Ze,wt,Ut),Y=Ze,_e=wt,he=Ut)},setLocked:function(Ze){A=Ze},setClear:function(Ze){tt!==Ze&&(e.clearStencil(Ze),tt=Ze)},reset:function(){A=!1,ee=null,z=null,ae=null,ue=null,Y=null,_e=null,he=null,tt=null}}}const a=new t,o=new i,c=new r,f=new WeakMap,h=new WeakMap;let g={},_={},p={},v=new WeakMap,T=[],w=null,d=!1,l=null,R=null,C=null,E=null,L=null,M=null,D=null,m=new He(0,0,0),x=0,O=!1,I=null,G=null,j=null,Z=null,W=null;const K=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,$=0;const le=e.getParameter(e.VERSION);le.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(le)[1]),k=$>=1):le.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(le)[1]),k=$>=2);let ge=null,ve={};const xe=e.getParameter(e.SCISSOR_BOX),Ye=e.getParameter(e.VIEWPORT),st=new xt().fromArray(xe),We=new xt().fromArray(Ye);function q(A,ee,z,ae){const ue=new Uint8Array(4),Y=e.createTexture();e.bindTexture(A,Y),e.texParameteri(A,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(A,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let _e=0;_e<z;_e++)A===e.TEXTURE_3D||A===e.TEXTURE_2D_ARRAY?e.texImage3D(ee,0,e.RGBA,1,1,ae,0,e.RGBA,e.UNSIGNED_BYTE,ue):e.texImage2D(ee+_e,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,ue);return Y}const te={};te[e.TEXTURE_2D]=q(e.TEXTURE_2D,e.TEXTURE_2D,1),te[e.TEXTURE_CUBE_MAP]=q(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[e.TEXTURE_2D_ARRAY]=q(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),te[e.TEXTURE_3D]=q(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),c.setClear(0),Q(e.DEPTH_TEST),o.setFunc(ki),ct(!1),ft(Sr),Q(e.CULL_FACE),Ge(zt);function Q(A){g[A]!==!0&&(e.enable(A),g[A]=!0)}function be(A){g[A]!==!1&&(e.disable(A),g[A]=!1)}function Pe(A,ee){return p[A]!==ee?(e.bindFramebuffer(A,ee),p[A]=ee,A===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=ee),A===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ae(A,ee){let z=T,ae=!1;if(A){z=v.get(ee),z===void 0&&(z=[],v.set(ee,z));const ue=A.textures;if(z.length!==ue.length||z[0]!==e.COLOR_ATTACHMENT0){for(let Y=0,_e=ue.length;Y<_e;Y++)z[Y]=e.COLOR_ATTACHMENT0+Y;z.length=ue.length,ae=!0}}else z[0]!==e.BACK&&(z[0]=e.BACK,ae=!0);ae&&e.drawBuffers(z)}function it(A){return w!==A?(e.useProgram(A),w=A,!0):!1}const ye={[Sn]:e.FUNC_ADD,[ho]:e.FUNC_SUBTRACT,[po]:e.FUNC_REVERSE_SUBTRACT};ye[_s]=e.MIN,ye[gs]=e.MAX;const Xe={[Lo]:e.ZERO,[Po]:e.ONE,[Co]:e.SRC_COLOR,[bo]:e.SRC_ALPHA,[Ro]:e.SRC_ALPHA_SATURATE,[Ao]:e.DST_COLOR,[To]:e.DST_ALPHA,[Mo]:e.ONE_MINUS_SRC_COLOR,[xo]:e.ONE_MINUS_SRC_ALPHA,[Eo]:e.ONE_MINUS_DST_COLOR,[So]:e.ONE_MINUS_DST_ALPHA,[vo]:e.CONSTANT_COLOR,[go]:e.ONE_MINUS_CONSTANT_COLOR,[_o]:e.CONSTANT_ALPHA,[mo]:e.ONE_MINUS_CONSTANT_ALPHA};function Ge(A,ee,z,ae,ue,Y,_e,he,tt,Ze){if(A===zt){d===!0&&(be(e.BLEND),d=!1);return}if(d===!1&&(Q(e.BLEND),d=!0),A!==is){if(A!==l||Ze!==O){if((R!==Sn||L!==Sn)&&(e.blendEquation(e.FUNC_ADD),R=Sn,L=Sn),Ze)switch(A){case Bn:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Mr:e.blendFunc(e.ONE,e.ONE);break;case xr:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case Er:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Qe("WebGLState: Invalid blending: ",A);break}else switch(A){case Bn:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Mr:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case xr:Qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Er:Qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qe("WebGLState: Invalid blending: ",A);break}C=null,E=null,M=null,D=null,m.set(0,0,0),x=0,l=A,O=Ze}return}ue=ue||ee,Y=Y||z,_e=_e||ae,(ee!==R||ue!==L)&&(e.blendEquationSeparate(ye[ee],ye[ue]),R=ee,L=ue),(z!==C||ae!==E||Y!==M||_e!==D)&&(e.blendFuncSeparate(Xe[z],Xe[ae],Xe[Y],Xe[_e]),C=z,E=ae,M=Y,D=_e),(he.equals(m)===!1||tt!==x)&&(e.blendColor(he.r,he.g,he.b,tt),m.copy(he),x=tt),l=A,O=!1}function Fe(A,ee){A.side===Bt?be(e.CULL_FACE):Q(e.CULL_FACE);let z=A.side===Tt;ee&&(z=!z),ct(z),A.blending===Bn&&A.transparent===!1?Ge(zt):Ge(A.blending,A.blendEquation,A.blendSrc,A.blendDst,A.blendEquationAlpha,A.blendSrcAlpha,A.blendDstAlpha,A.blendColor,A.blendAlpha,A.premultipliedAlpha),o.setFunc(A.depthFunc),o.setTest(A.depthTest),o.setMask(A.depthWrite),a.setMask(A.colorWrite);const ae=A.stencilWrite;c.setTest(ae),ae&&(c.setMask(A.stencilWriteMask),c.setFunc(A.stencilFunc,A.stencilRef,A.stencilFuncMask),c.setOp(A.stencilFail,A.stencilZFail,A.stencilZPass)),ht(A.polygonOffset,A.polygonOffsetFactor,A.polygonOffsetUnits),A.alphaToCoverage===!0?Q(e.SAMPLE_ALPHA_TO_COVERAGE):be(e.SAMPLE_ALPHA_TO_COVERAGE)}function ct(A){I!==A&&(A?e.frontFace(e.CW):e.frontFace(e.CCW),I=A)}function ft(A){A!==ts?(Q(e.CULL_FACE),A!==G&&(A===Sr?e.cullFace(e.BACK):A===ns?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):be(e.CULL_FACE),G=A}function pt(A){A!==j&&(k&&e.lineWidth(A),j=A)}function ht(A,ee,z){A?(Q(e.POLYGON_OFFSET_FILL),(Z!==ee||W!==z)&&(Z=ee,W=z,o.getReversed()&&(ee=-ee),e.polygonOffset(ee,z))):be(e.POLYGON_OFFSET_FILL)}function et(A){A?Q(e.SCISSOR_TEST):be(e.SCISSOR_TEST)}function lt(A){A===void 0&&(A=e.TEXTURE0+K-1),ge!==A&&(e.activeTexture(A),ge=A)}function b(A,ee,z){z===void 0&&(ge===null?z=e.TEXTURE0+K-1:z=ge);let ae=ve[z];ae===void 0&&(ae={type:void 0,texture:void 0},ve[z]=ae),(ae.type!==A||ae.texture!==ee)&&(ge!==z&&(e.activeTexture(z),ge=z),e.bindTexture(A,ee||te[A]),ae.type=A,ae.texture=ee)}function St(){const A=ve[ge];A!==void 0&&A.type!==void 0&&(e.bindTexture(A.type,null),A.type=void 0,A.texture=void 0)}function ke(){try{e.compressedTexImage2D(...arguments)}catch(A){Qe("WebGLState:",A)}}function S(){try{e.compressedTexImage3D(...arguments)}catch(A){Qe("WebGLState:",A)}}function s(){try{e.texSubImage2D(...arguments)}catch(A){Qe("WebGLState:",A)}}function U(){try{e.texSubImage3D(...arguments)}catch(A){Qe("WebGLState:",A)}}function F(){try{e.compressedTexSubImage2D(...arguments)}catch(A){Qe("WebGLState:",A)}}function H(){try{e.compressedTexSubImage3D(...arguments)}catch(A){Qe("WebGLState:",A)}}function J(){try{e.texStorage2D(...arguments)}catch(A){Qe("WebGLState:",A)}}function ne(){try{e.texStorage3D(...arguments)}catch(A){Qe("WebGLState:",A)}}function V(){try{e.texImage2D(...arguments)}catch(A){Qe("WebGLState:",A)}}function X(){try{e.texImage3D(...arguments)}catch(A){Qe("WebGLState:",A)}}function ie(A){return _[A]!==void 0?_[A]:e.getParameter(A)}function Se(A,ee){_[A]!==ee&&(e.pixelStorei(A,ee),_[A]=ee)}function oe(A){st.equals(A)===!1&&(e.scissor(A.x,A.y,A.z,A.w),st.copy(A))}function re(A){We.equals(A)===!1&&(e.viewport(A.x,A.y,A.z,A.w),We.copy(A))}function Te(A,ee){let z=h.get(ee);z===void 0&&(z=new WeakMap,h.set(ee,z));let ae=z.get(A);ae===void 0&&(ae=e.getUniformBlockIndex(ee,A.name),z.set(A,ae))}function Re(A,ee){const ae=h.get(ee).get(A);f.get(ee)!==ae&&(e.uniformBlockBinding(ee,ae,A.__bindingPointIndex),f.set(ee,ae))}function Le(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),g={},_={},ge=null,ve={},p={},v=new WeakMap,T=[],w=null,d=!1,l=null,R=null,C=null,E=null,L=null,M=null,D=null,m=new He(0,0,0),x=0,O=!1,I=null,G=null,j=null,Z=null,W=null,st.set(0,0,e.canvas.width,e.canvas.height),We.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),c.reset()}return{buffers:{color:a,depth:o,stencil:c},enable:Q,disable:be,bindFramebuffer:Pe,drawBuffers:Ae,useProgram:it,setBlending:Ge,setMaterial:Fe,setFlipSided:ct,setCullFace:ft,setLineWidth:pt,setPolygonOffset:ht,setScissorTest:et,activeTexture:lt,bindTexture:b,unbindTexture:St,compressedTexImage2D:ke,compressedTexImage3D:S,texImage2D:V,texImage3D:X,pixelStorei:Se,getParameter:ie,updateUBOMapping:Te,uniformBlockBinding:Re,texStorage2D:J,texStorage3D:ne,texSubImage2D:s,texSubImage3D:U,compressedTexSubImage2D:F,compressedTexSubImage3D:H,scissor:oe,viewport:re,reset:Le}}function Ud(e,n,t,i,r,a,o){const c=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,f=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new vt,g=new WeakMap,_=new Set;let p;const v=new WeakMap;let T=!1;try{T=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function w(S,s){return T?new OffscreenCanvas(S,s):us("canvas")}function d(S,s,U){let F=1;const H=ke(S);if((H.width>U||H.height>U)&&(F=U/Math.max(H.width,H.height)),F<1)if(typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&S instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&S instanceof ImageBitmap||typeof VideoFrame<"u"&&S instanceof VideoFrame){const J=Math.floor(F*H.width),ne=Math.floor(F*H.height);p===void 0&&(p=w(J,ne));const V=s?w(J,ne):p;return V.width=J,V.height=ne,V.getContext("2d").drawImage(S,0,0,J,ne),Ve("WebGLRenderer: Texture has been resized from ("+H.width+"x"+H.height+") to ("+J+"x"+ne+")."),V}else return"data"in S&&Ve("WebGLRenderer: Image in DataTexture is too big ("+H.width+"x"+H.height+")."),S;return S}function l(S){return S.generateMipmaps}function R(S){e.generateMipmap(S)}function C(S){return S.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:S.isWebGL3DRenderTarget?e.TEXTURE_3D:S.isWebGLArrayRenderTarget||S.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function E(S,s,U,F,H,J=!1){if(S!==null){if(e[S]!==void 0)return e[S];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+S+"'")}let ne;F&&(ne=n.get("EXT_texture_norm16"),ne||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let V=s;if(s===e.RED&&(U===e.FLOAT&&(V=e.R32F),U===e.HALF_FLOAT&&(V=e.R16F),U===e.UNSIGNED_BYTE&&(V=e.R8),U===e.UNSIGNED_SHORT&&ne&&(V=ne.R16_EXT),U===e.SHORT&&ne&&(V=ne.R16_SNORM_EXT)),s===e.RED_INTEGER&&(U===e.UNSIGNED_BYTE&&(V=e.R8UI),U===e.UNSIGNED_SHORT&&(V=e.R16UI),U===e.UNSIGNED_INT&&(V=e.R32UI),U===e.BYTE&&(V=e.R8I),U===e.SHORT&&(V=e.R16I),U===e.INT&&(V=e.R32I)),s===e.RG&&(U===e.FLOAT&&(V=e.RG32F),U===e.HALF_FLOAT&&(V=e.RG16F),U===e.UNSIGNED_BYTE&&(V=e.RG8),U===e.UNSIGNED_SHORT&&ne&&(V=ne.RG16_EXT),U===e.SHORT&&ne&&(V=ne.RG16_SNORM_EXT)),s===e.RG_INTEGER&&(U===e.UNSIGNED_BYTE&&(V=e.RG8UI),U===e.UNSIGNED_SHORT&&(V=e.RG16UI),U===e.UNSIGNED_INT&&(V=e.RG32UI),U===e.BYTE&&(V=e.RG8I),U===e.SHORT&&(V=e.RG16I),U===e.INT&&(V=e.RG32I)),s===e.RGB_INTEGER&&(U===e.UNSIGNED_BYTE&&(V=e.RGB8UI),U===e.UNSIGNED_SHORT&&(V=e.RGB16UI),U===e.UNSIGNED_INT&&(V=e.RGB32UI),U===e.BYTE&&(V=e.RGB8I),U===e.SHORT&&(V=e.RGB16I),U===e.INT&&(V=e.RGB32I)),s===e.RGBA_INTEGER&&(U===e.UNSIGNED_BYTE&&(V=e.RGBA8UI),U===e.UNSIGNED_SHORT&&(V=e.RGBA16UI),U===e.UNSIGNED_INT&&(V=e.RGBA32UI),U===e.BYTE&&(V=e.RGBA8I),U===e.SHORT&&(V=e.RGBA16I),U===e.INT&&(V=e.RGBA32I)),s===e.RGB&&(U===e.UNSIGNED_SHORT&&ne&&(V=ne.RGB16_EXT),U===e.SHORT&&ne&&(V=ne.RGB16_SNORM_EXT),U===e.UNSIGNED_INT_5_9_9_9_REV&&(V=e.RGB9_E5),U===e.UNSIGNED_INT_10F_11F_11F_REV&&(V=e.R11F_G11F_B10F)),s===e.RGBA){const X=J?ba:Je.getTransfer(H);U===e.FLOAT&&(V=e.RGBA32F),U===e.HALF_FLOAT&&(V=e.RGBA16F),U===e.UNSIGNED_BYTE&&(V=X===je?e.SRGB8_ALPHA8:e.RGBA8),U===e.UNSIGNED_SHORT&&ne&&(V=ne.RGBA16_EXT),U===e.SHORT&&ne&&(V=ne.RGBA16_SNORM_EXT),U===e.UNSIGNED_SHORT_4_4_4_4&&(V=e.RGBA4),U===e.UNSIGNED_SHORT_5_5_5_1&&(V=e.RGB5_A1)}return(V===e.R16F||V===e.R32F||V===e.RG16F||V===e.RG32F||V===e.RGBA16F||V===e.RGBA32F)&&n.get("EXT_color_buffer_float"),V}function L(S,s){let U;return S?s===null||s===sn||s===Ln?U=e.DEPTH24_STENCIL8:s===jt?U=e.DEPTH32F_STENCIL8:s===Wn&&(U=e.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):s===null||s===sn||s===Ln?U=e.DEPTH_COMPONENT24:s===jt?U=e.DEPTH_COMPONENT32F:s===Wn&&(U=e.DEPTH_COMPONENT16),U}function M(S,s){return l(S)===!0||S.isFramebufferTexture&&S.minFilter!==Wt&&S.minFilter!==gt?Math.log2(Math.max(s.width,s.height))+1:S.mipmaps!==void 0&&S.mipmaps.length>0?S.mipmaps.length:S.isCompressedTexture&&Array.isArray(S.image)?s.mipmaps.length:1}function D(S){const s=S.target;s.removeEventListener("dispose",D),x(s),s.isVideoTexture&&g.delete(s),s.isHTMLTexture&&_.delete(s)}function m(S){const s=S.target;s.removeEventListener("dispose",m),I(s)}function x(S){const s=i.get(S);if(s.__webglInit===void 0)return;const U=S.source,F=v.get(U);if(F){const H=F[s.__cacheKey];H.usedTimes--,H.usedTimes===0&&O(S),Object.keys(F).length===0&&v.delete(U)}i.remove(S)}function O(S){const s=i.get(S);e.deleteTexture(s.__webglTexture);const U=S.source,F=v.get(U);delete F[s.__cacheKey],o.memory.textures--}function I(S){const s=i.get(S);if(S.depthTexture&&(S.depthTexture.dispose(),i.remove(S.depthTexture)),S.isWebGLCubeRenderTarget)for(let F=0;F<6;F++){if(Array.isArray(s.__webglFramebuffer[F]))for(let H=0;H<s.__webglFramebuffer[F].length;H++)e.deleteFramebuffer(s.__webglFramebuffer[F][H]);else e.deleteFramebuffer(s.__webglFramebuffer[F]);s.__webglDepthbuffer&&e.deleteRenderbuffer(s.__webglDepthbuffer[F])}else{if(Array.isArray(s.__webglFramebuffer))for(let F=0;F<s.__webglFramebuffer.length;F++)e.deleteFramebuffer(s.__webglFramebuffer[F]);else e.deleteFramebuffer(s.__webglFramebuffer);if(s.__webglDepthbuffer&&e.deleteRenderbuffer(s.__webglDepthbuffer),s.__webglMultisampledFramebuffer&&e.deleteFramebuffer(s.__webglMultisampledFramebuffer),s.__webglColorRenderbuffer)for(let F=0;F<s.__webglColorRenderbuffer.length;F++)s.__webglColorRenderbuffer[F]&&e.deleteRenderbuffer(s.__webglColorRenderbuffer[F]);s.__webglDepthRenderbuffer&&e.deleteRenderbuffer(s.__webglDepthRenderbuffer)}const U=S.textures;for(let F=0,H=U.length;F<H;F++){const J=i.get(U[F]);J.__webglTexture&&(e.deleteTexture(J.__webglTexture),o.memory.textures--),i.remove(U[F])}i.remove(S)}let G=0;function j(){G=0}function Z(){return G}function W(S){G=S}function K(){const S=G;return S>=r.maxTextures&&Ve("WebGLTextures: Trying to use "+S+" texture units while this GPU supports only "+r.maxTextures),G+=1,S}function k(S){const s=[];return s.push(S.wrapS),s.push(S.wrapT),s.push(S.wrapR||0),s.push(S.magFilter),s.push(S.minFilter),s.push(S.anisotropy),s.push(S.internalFormat),s.push(S.format),s.push(S.type),s.push(S.generateMipmaps),s.push(S.premultiplyAlpha),s.push(S.flipY),s.push(S.unpackAlignment),s.push(S.colorSpace),s.join()}function $(S,s){const U=i.get(S);if(S.isVideoTexture&&b(S),S.isRenderTargetTexture===!1&&S.isExternalTexture!==!0&&S.version>0&&U.__version!==S.version){const F=S.image;if(F===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(F.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{be(U,S,s);return}}else S.isExternalTexture&&(U.__webglTexture=S.sourceTexture?S.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,U.__webglTexture,e.TEXTURE0+s)}function le(S,s){const U=i.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&U.__version!==S.version){be(U,S,s);return}else S.isExternalTexture&&(U.__webglTexture=S.sourceTexture?S.sourceTexture:null);t.bindTexture(e.TEXTURE_2D_ARRAY,U.__webglTexture,e.TEXTURE0+s)}function ge(S,s){const U=i.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&U.__version!==S.version){be(U,S,s);return}t.bindTexture(e.TEXTURE_3D,U.__webglTexture,e.TEXTURE0+s)}function ve(S,s){const U=i.get(S);if(S.isCubeDepthTexture!==!0&&S.version>0&&U.__version!==S.version){Pe(U,S,s);return}t.bindTexture(e.TEXTURE_CUBE_MAP,U.__webglTexture,e.TEXTURE0+s)}const xe={[kn]:e.REPEAT,[Vn]:e.CLAMP_TO_EDGE,[oa]:e.MIRRORED_REPEAT},Ye={[Wt]:e.NEAREST,[sa]:e.NEAREST_MIPMAP_NEAREST,[Tn]:e.NEAREST_MIPMAP_LINEAR,[gt]:e.LINEAR,[On]:e.LINEAR_MIPMAP_NEAREST,[$t]:e.LINEAR_MIPMAP_LINEAR},st={[yo]:e.NEVER,[No]:e.ALWAYS,[Io]:e.LESS,[bi]:e.LEQUAL,[Do]:e.EQUAL,[Ri]:e.GEQUAL,[Uo]:e.GREATER,[wo]:e.NOTEQUAL};function We(S,s){if(s.type===jt&&n.has("OES_texture_float_linear")===!1&&(s.magFilter===gt||s.magFilter===On||s.magFilter===Tn||s.magFilter===$t||s.minFilter===gt||s.minFilter===On||s.minFilter===Tn||s.minFilter===$t)&&Ve("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(S,e.TEXTURE_WRAP_S,xe[s.wrapS]),e.texParameteri(S,e.TEXTURE_WRAP_T,xe[s.wrapT]),(S===e.TEXTURE_3D||S===e.TEXTURE_2D_ARRAY)&&e.texParameteri(S,e.TEXTURE_WRAP_R,xe[s.wrapR]),e.texParameteri(S,e.TEXTURE_MAG_FILTER,Ye[s.magFilter]),e.texParameteri(S,e.TEXTURE_MIN_FILTER,Ye[s.minFilter]),s.compareFunction&&(e.texParameteri(S,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(S,e.TEXTURE_COMPARE_FUNC,st[s.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(s.magFilter===Wt||s.minFilter!==Tn&&s.minFilter!==$t||s.type===jt&&n.has("OES_texture_float_linear")===!1)return;if(s.anisotropy>1||i.get(s).__currentAnisotropy){const U=n.get("EXT_texture_filter_anisotropic");e.texParameterf(S,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(s.anisotropy,r.getMaxAnisotropy())),i.get(s).__currentAnisotropy=s.anisotropy}}}function q(S,s){let U=!1;S.__webglInit===void 0&&(S.__webglInit=!0,s.addEventListener("dispose",D));const F=s.source;let H=v.get(F);H===void 0&&(H={},v.set(F,H));const J=k(s);if(J!==S.__cacheKey){H[J]===void 0&&(H[J]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,U=!0),H[J].usedTimes++;const ne=H[S.__cacheKey];ne!==void 0&&(H[S.__cacheKey].usedTimes--,ne.usedTimes===0&&O(s)),S.__cacheKey=J,S.__webglTexture=H[J].texture}return U}function te(S,s,U){return Math.floor(Math.floor(S/U)/s)}function Q(S,s,U,F){const J=S.updateRanges;if(J.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,s.width,s.height,U,F,s.data);else{J.sort((Se,oe)=>Se.start-oe.start);let ne=0;for(let Se=1;Se<J.length;Se++){const oe=J[ne],re=J[Se],Te=oe.start+oe.count,Re=te(re.start,s.width,4),Le=te(oe.start,s.width,4);re.start<=Te+1&&Re===Le&&te(re.start+re.count-1,s.width,4)===Re?oe.count=Math.max(oe.count,re.start+re.count-oe.start):(++ne,J[ne]=re)}J.length=ne+1;const V=t.getParameter(e.UNPACK_ROW_LENGTH),X=t.getParameter(e.UNPACK_SKIP_PIXELS),ie=t.getParameter(e.UNPACK_SKIP_ROWS);t.pixelStorei(e.UNPACK_ROW_LENGTH,s.width);for(let Se=0,oe=J.length;Se<oe;Se++){const re=J[Se],Te=Math.floor(re.start/4),Re=Math.ceil(re.count/4),Le=Te%s.width,A=Math.floor(Te/s.width),ee=Re,z=1;t.pixelStorei(e.UNPACK_SKIP_PIXELS,Le),t.pixelStorei(e.UNPACK_SKIP_ROWS,A),t.texSubImage2D(e.TEXTURE_2D,0,Le,A,ee,z,U,F,s.data)}S.clearUpdateRanges(),t.pixelStorei(e.UNPACK_ROW_LENGTH,V),t.pixelStorei(e.UNPACK_SKIP_PIXELS,X),t.pixelStorei(e.UNPACK_SKIP_ROWS,ie)}}function be(S,s,U){let F=e.TEXTURE_2D;(s.isDataArrayTexture||s.isCompressedArrayTexture)&&(F=e.TEXTURE_2D_ARRAY),s.isData3DTexture&&(F=e.TEXTURE_3D);const H=q(S,s),J=s.source;t.bindTexture(F,S.__webglTexture,e.TEXTURE0+U);const ne=i.get(J);if(J.version!==ne.__version||H===!0){if(t.activeTexture(e.TEXTURE0+U),(typeof ImageBitmap<"u"&&s.image instanceof ImageBitmap)===!1){const z=Je.getPrimaries(Je.workingColorSpace),ae=s.colorSpace===nn?null:Je.getPrimaries(s.colorSpace),ue=s.colorSpace===nn||z===ae?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,ue)}t.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment);let X=d(s.image,!1,r.maxTextureSize);X=St(s,X);const ie=a.convert(s.format,s.colorSpace),Se=a.convert(s.type);let oe=E(s.internalFormat,ie,Se,s.normalized,s.colorSpace,s.isVideoTexture);We(F,s);let re;const Te=s.mipmaps,Re=s.isVideoTexture!==!0,Le=ne.__version===void 0||H===!0,A=J.dataReady,ee=M(s,X);if(s.isDepthTexture)oe=L(s.format===un,s.type),Le&&(Re?t.texStorage2D(e.TEXTURE_2D,1,oe,X.width,X.height):t.texImage2D(e.TEXTURE_2D,0,oe,X.width,X.height,0,ie,Se,null));else if(s.isDataTexture)if(Te.length>0){Re&&Le&&t.texStorage2D(e.TEXTURE_2D,ee,oe,Te[0].width,Te[0].height);for(let z=0,ae=Te.length;z<ae;z++)re=Te[z],Re?A&&t.texSubImage2D(e.TEXTURE_2D,z,0,0,re.width,re.height,ie,Se,re.data):t.texImage2D(e.TEXTURE_2D,z,oe,re.width,re.height,0,ie,Se,re.data);s.generateMipmaps=!1}else Re?(Le&&t.texStorage2D(e.TEXTURE_2D,ee,oe,X.width,X.height),A&&Q(s,X,ie,Se)):t.texImage2D(e.TEXTURE_2D,0,oe,X.width,X.height,0,ie,Se,X.data);else if(s.isCompressedTexture)if(s.isCompressedArrayTexture){Re&&Le&&t.texStorage3D(e.TEXTURE_2D_ARRAY,ee,oe,Te[0].width,Te[0].height,X.depth);for(let z=0,ae=Te.length;z<ae;z++)if(re=Te[z],s.format!==kt)if(ie!==null)if(Re){if(A)if(s.layerUpdates.size>0){const ue=Ar(re.width,re.height,s.format,s.type);for(const Y of s.layerUpdates){const _e=re.data.subarray(Y*ue/re.data.BYTES_PER_ELEMENT,(Y+1)*ue/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,z,0,0,Y,re.width,re.height,1,ie,_e)}s.clearLayerUpdates()}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,z,0,0,0,re.width,re.height,X.depth,ie,re.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,z,oe,re.width,re.height,X.depth,0,re.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Re?A&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,z,0,0,0,re.width,re.height,X.depth,ie,Se,re.data):t.texImage3D(e.TEXTURE_2D_ARRAY,z,oe,re.width,re.height,X.depth,0,ie,Se,re.data)}else{Re&&Le&&t.texStorage2D(e.TEXTURE_2D,ee,oe,Te[0].width,Te[0].height);for(let z=0,ae=Te.length;z<ae;z++)re=Te[z],s.format!==kt?ie!==null?Re?A&&t.compressedTexSubImage2D(e.TEXTURE_2D,z,0,0,re.width,re.height,ie,re.data):t.compressedTexImage2D(e.TEXTURE_2D,z,oe,re.width,re.height,0,re.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Re?A&&t.texSubImage2D(e.TEXTURE_2D,z,0,0,re.width,re.height,ie,Se,re.data):t.texImage2D(e.TEXTURE_2D,z,oe,re.width,re.height,0,ie,Se,re.data)}else if(s.isDataArrayTexture)if(Re){if(Le&&t.texStorage3D(e.TEXTURE_2D_ARRAY,ee,oe,X.width,X.height,X.depth),A)if(s.layerUpdates.size>0){const z=Ar(X.width,X.height,s.format,s.type);for(const ae of s.layerUpdates){const ue=X.data.subarray(ae*z/X.data.BYTES_PER_ELEMENT,(ae+1)*z/X.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,ae,X.width,X.height,1,ie,Se,ue)}s.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,X.width,X.height,X.depth,ie,Se,X.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,oe,X.width,X.height,X.depth,0,ie,Se,X.data);else if(s.isData3DTexture)Re?(Le&&t.texStorage3D(e.TEXTURE_3D,ee,oe,X.width,X.height,X.depth),A&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,X.width,X.height,X.depth,ie,Se,X.data)):t.texImage3D(e.TEXTURE_3D,0,oe,X.width,X.height,X.depth,0,ie,Se,X.data);else if(s.isFramebufferTexture){if(Le)if(Re)t.texStorage2D(e.TEXTURE_2D,ee,oe,X.width,X.height);else{let z=X.width,ae=X.height;for(let ue=0;ue<ee;ue++)t.texImage2D(e.TEXTURE_2D,ue,oe,z,ae,0,ie,Se,null),z>>=1,ae>>=1}}else if(s.isHTMLTexture){if("texElementImage2D"in e){const z=e.canvas;if(z.hasAttribute("layoutsubtree")||z.setAttribute("layoutsubtree","true"),X.parentNode!==z){z.appendChild(X),_.add(s),z.onpaint=ae=>{const ue=ae.changedElements;for(const Y of _)ue.includes(Y.image)&&(Y.needsUpdate=!0)},z.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,X);else{const ue=e.RGBA,Y=e.RGBA,_e=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,ue,Y,_e,X)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(Te.length>0){if(Re&&Le){const z=ke(Te[0]);t.texStorage2D(e.TEXTURE_2D,ee,oe,z.width,z.height)}for(let z=0,ae=Te.length;z<ae;z++)re=Te[z],Re?A&&t.texSubImage2D(e.TEXTURE_2D,z,0,0,ie,Se,re):t.texImage2D(e.TEXTURE_2D,z,oe,ie,Se,re);s.generateMipmaps=!1}else if(Re){if(Le){const z=ke(X);t.texStorage2D(e.TEXTURE_2D,ee,oe,z.width,z.height)}A&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,ie,Se,X)}else t.texImage2D(e.TEXTURE_2D,0,oe,ie,Se,X);l(s)&&R(F),ne.__version=J.version,s.onUpdate&&s.onUpdate(s)}S.__version=s.version}function Pe(S,s,U){if(s.image.length!==6)return;const F=q(S,s),H=s.source;t.bindTexture(e.TEXTURE_CUBE_MAP,S.__webglTexture,e.TEXTURE0+U);const J=i.get(H);if(H.version!==J.__version||F===!0){t.activeTexture(e.TEXTURE0+U);const ne=Je.getPrimaries(Je.workingColorSpace),V=s.colorSpace===nn?null:Je.getPrimaries(s.colorSpace),X=s.colorSpace===nn||ne===V?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),t.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,X);const ie=s.isCompressedTexture||s.image[0].isCompressedTexture,Se=s.image[0]&&s.image[0].isDataTexture,oe=[];for(let Y=0;Y<6;Y++)!ie&&!Se?oe[Y]=d(s.image[Y],!0,r.maxCubemapSize):oe[Y]=Se?s.image[Y].image:s.image[Y],oe[Y]=St(s,oe[Y]);const re=oe[0],Te=a.convert(s.format,s.colorSpace),Re=a.convert(s.type),Le=E(s.internalFormat,Te,Re,s.normalized,s.colorSpace),A=s.isVideoTexture!==!0,ee=J.__version===void 0||F===!0,z=H.dataReady;let ae=M(s,re);We(e.TEXTURE_CUBE_MAP,s);let ue;if(ie){A&&ee&&t.texStorage2D(e.TEXTURE_CUBE_MAP,ae,Le,re.width,re.height);for(let Y=0;Y<6;Y++){ue=oe[Y].mipmaps;for(let _e=0;_e<ue.length;_e++){const he=ue[_e];s.format!==kt?Te!==null?A?z&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e,0,0,he.width,he.height,Te,he.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e,Le,he.width,he.height,0,he.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):A?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e,0,0,he.width,he.height,Te,Re,he.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e,Le,he.width,he.height,0,Te,Re,he.data)}}}else{if(ue=s.mipmaps,A&&ee){ue.length>0&&ae++;const Y=ke(oe[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,ae,Le,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(Se){A?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,oe[Y].width,oe[Y].height,Te,Re,oe[Y].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Le,oe[Y].width,oe[Y].height,0,Te,Re,oe[Y].data);for(let _e=0;_e<ue.length;_e++){const tt=ue[_e].image[Y].image;A?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e+1,0,0,tt.width,tt.height,Te,Re,tt.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e+1,Le,tt.width,tt.height,0,Te,Re,tt.data)}}else{A?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,Te,Re,oe[Y]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Le,Te,Re,oe[Y]);for(let _e=0;_e<ue.length;_e++){const he=ue[_e];A?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e+1,0,0,Te,Re,he.image[Y]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_e+1,Le,Te,Re,he.image[Y])}}}l(s)&&R(e.TEXTURE_CUBE_MAP),J.__version=H.version,s.onUpdate&&s.onUpdate(s)}S.__version=s.version}function Ae(S,s,U,F,H,J){const ne=a.convert(U.format,U.colorSpace),V=a.convert(U.type),X=E(U.internalFormat,ne,V,U.normalized,U.colorSpace),ie=i.get(s),Se=i.get(U);if(Se.__renderTarget=s,!ie.__hasExternalTextures){const oe=Math.max(1,s.width>>J),re=Math.max(1,s.height>>J);H===e.TEXTURE_3D||H===e.TEXTURE_2D_ARRAY?t.texImage3D(H,J,X,oe,re,s.depth,0,ne,V,null):t.texImage2D(H,J,X,oe,re,0,ne,V,null)}t.bindFramebuffer(e.FRAMEBUFFER,S),lt(s)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,F,H,Se.__webglTexture,0,et(s)):(H===e.TEXTURE_2D||H>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&H<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,F,H,Se.__webglTexture,J),t.bindFramebuffer(e.FRAMEBUFFER,null)}function it(S,s,U){if(e.bindRenderbuffer(e.RENDERBUFFER,S),s.depthBuffer){const F=s.depthTexture,H=F&&F.isDepthTexture?F.type:null,J=L(s.stencilBuffer,H),ne=s.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;lt(s)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,et(s),J,s.width,s.height):U?e.renderbufferStorageMultisample(e.RENDERBUFFER,et(s),J,s.width,s.height):e.renderbufferStorage(e.RENDERBUFFER,J,s.width,s.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,ne,e.RENDERBUFFER,S)}else{const F=s.textures;for(let H=0;H<F.length;H++){const J=F[H],ne=a.convert(J.format,J.colorSpace),V=a.convert(J.type),X=E(J.internalFormat,ne,V,J.normalized,J.colorSpace);lt(s)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,et(s),X,s.width,s.height):U?e.renderbufferStorageMultisample(e.RENDERBUFFER,et(s),X,s.width,s.height):e.renderbufferStorage(e.RENDERBUFFER,X,s.width,s.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ye(S,s,U){const F=s.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(e.FRAMEBUFFER,S),!(s.depthTexture&&s.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const H=i.get(s.depthTexture);if(H.__renderTarget=s,(!H.__webglTexture||s.depthTexture.image.width!==s.width||s.depthTexture.image.height!==s.height)&&(s.depthTexture.image.width=s.width,s.depthTexture.image.height=s.height,s.depthTexture.needsUpdate=!0),F){if(H.__webglInit===void 0&&(H.__webglInit=!0,s.depthTexture.addEventListener("dispose",D)),H.__webglTexture===void 0){H.__webglTexture=e.createTexture(),t.bindTexture(e.TEXTURE_CUBE_MAP,H.__webglTexture),We(e.TEXTURE_CUBE_MAP,s.depthTexture);const ie=a.convert(s.depthTexture.format),Se=a.convert(s.depthTexture.type);let oe;s.depthTexture.format===mn?oe=e.DEPTH_COMPONENT24:s.depthTexture.format===un&&(oe=e.DEPTH24_STENCIL8);for(let re=0;re<6;re++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,oe,s.width,s.height,0,ie,Se,null)}}else $(s.depthTexture,0);const J=H.__webglTexture,ne=et(s),V=F?e.TEXTURE_CUBE_MAP_POSITIVE_X+U:e.TEXTURE_2D,X=s.depthTexture.format===un?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(s.depthTexture.format===mn)lt(s)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,X,V,J,0,ne):e.framebufferTexture2D(e.FRAMEBUFFER,X,V,J,0);else if(s.depthTexture.format===un)lt(s)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,X,V,J,0,ne):e.framebufferTexture2D(e.FRAMEBUFFER,X,V,J,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Xe(S){const s=i.get(S),U=S.isWebGLCubeRenderTarget===!0;if(s.__boundDepthTexture!==S.depthTexture){const F=S.depthTexture;if(s.__depthDisposeCallback&&s.__depthDisposeCallback(),F){const H=()=>{delete s.__boundDepthTexture,delete s.__depthDisposeCallback,F.removeEventListener("dispose",H)};F.addEventListener("dispose",H),s.__depthDisposeCallback=H}s.__boundDepthTexture=F}if(S.depthTexture&&!s.__autoAllocateDepthBuffer)if(U)for(let F=0;F<6;F++)ye(s.__webglFramebuffer[F],S,F);else{const F=S.texture.mipmaps;F&&F.length>0?ye(s.__webglFramebuffer[0],S,0):ye(s.__webglFramebuffer,S,0)}else if(U){s.__webglDepthbuffer=[];for(let F=0;F<6;F++)if(t.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer[F]),s.__webglDepthbuffer[F]===void 0)s.__webglDepthbuffer[F]=e.createRenderbuffer(),it(s.__webglDepthbuffer[F],S,!1);else{const H=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,J=s.__webglDepthbuffer[F];e.bindRenderbuffer(e.RENDERBUFFER,J),e.framebufferRenderbuffer(e.FRAMEBUFFER,H,e.RENDERBUFFER,J)}}else{const F=S.texture.mipmaps;if(F&&F.length>0?t.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),s.__webglDepthbuffer===void 0)s.__webglDepthbuffer=e.createRenderbuffer(),it(s.__webglDepthbuffer,S,!1);else{const H=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,J=s.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,J),e.framebufferRenderbuffer(e.FRAMEBUFFER,H,e.RENDERBUFFER,J)}}t.bindFramebuffer(e.FRAMEBUFFER,null)}function Ge(S,s,U){const F=i.get(S);s!==void 0&&Ae(F.__webglFramebuffer,S,S.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),U!==void 0&&Xe(S)}function Fe(S){const s=S.texture,U=i.get(S),F=i.get(s);S.addEventListener("dispose",m);const H=S.textures,J=S.isWebGLCubeRenderTarget===!0,ne=H.length>1;if(ne||(F.__webglTexture===void 0&&(F.__webglTexture=e.createTexture()),F.__version=s.version,o.memory.textures++),J){U.__webglFramebuffer=[];for(let V=0;V<6;V++)if(s.mipmaps&&s.mipmaps.length>0){U.__webglFramebuffer[V]=[];for(let X=0;X<s.mipmaps.length;X++)U.__webglFramebuffer[V][X]=e.createFramebuffer()}else U.__webglFramebuffer[V]=e.createFramebuffer()}else{if(s.mipmaps&&s.mipmaps.length>0){U.__webglFramebuffer=[];for(let V=0;V<s.mipmaps.length;V++)U.__webglFramebuffer[V]=e.createFramebuffer()}else U.__webglFramebuffer=e.createFramebuffer();if(ne)for(let V=0,X=H.length;V<X;V++){const ie=i.get(H[V]);ie.__webglTexture===void 0&&(ie.__webglTexture=e.createTexture(),o.memory.textures++)}if(S.samples>0&&lt(S)===!1){U.__webglMultisampledFramebuffer=e.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let V=0;V<H.length;V++){const X=H[V];U.__webglColorRenderbuffer[V]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,U.__webglColorRenderbuffer[V]);const ie=a.convert(X.format,X.colorSpace),Se=a.convert(X.type),oe=E(X.internalFormat,ie,Se,X.normalized,X.colorSpace,S.isXRRenderTarget===!0),re=et(S);e.renderbufferStorageMultisample(e.RENDERBUFFER,re,oe,S.width,S.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+V,e.RENDERBUFFER,U.__webglColorRenderbuffer[V])}e.bindRenderbuffer(e.RENDERBUFFER,null),S.depthBuffer&&(U.__webglDepthRenderbuffer=e.createRenderbuffer(),it(U.__webglDepthRenderbuffer,S,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(J){t.bindTexture(e.TEXTURE_CUBE_MAP,F.__webglTexture),We(e.TEXTURE_CUBE_MAP,s);for(let V=0;V<6;V++)if(s.mipmaps&&s.mipmaps.length>0)for(let X=0;X<s.mipmaps.length;X++)Ae(U.__webglFramebuffer[V][X],S,s,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+V,X);else Ae(U.__webglFramebuffer[V],S,s,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+V,0);l(s)&&R(e.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ne){for(let V=0,X=H.length;V<X;V++){const ie=H[V],Se=i.get(ie);let oe=e.TEXTURE_2D;(S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(oe=S.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(oe,Se.__webglTexture),We(oe,ie),Ae(U.__webglFramebuffer,S,ie,e.COLOR_ATTACHMENT0+V,oe,0),l(ie)&&R(oe)}t.unbindTexture()}else{let V=e.TEXTURE_2D;if((S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(V=S.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(V,F.__webglTexture),We(V,s),s.mipmaps&&s.mipmaps.length>0)for(let X=0;X<s.mipmaps.length;X++)Ae(U.__webglFramebuffer[X],S,s,e.COLOR_ATTACHMENT0,V,X);else Ae(U.__webglFramebuffer,S,s,e.COLOR_ATTACHMENT0,V,0);l(s)&&R(V),t.unbindTexture()}S.depthBuffer&&Xe(S)}function ct(S){const s=S.textures;for(let U=0,F=s.length;U<F;U++){const H=s[U];if(l(H)){const J=C(S),ne=i.get(H).__webglTexture;t.bindTexture(J,ne),R(J),t.unbindTexture()}}}const ft=[],pt=[];function ht(S){if(S.samples>0){if(lt(S)===!1){const s=S.textures,U=S.width,F=S.height;let H=e.COLOR_BUFFER_BIT;const J=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ne=i.get(S),V=s.length>1;if(V)for(let ie=0;ie<s.length;ie++)t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,ne.__webglMultisampledFramebuffer);const X=S.texture.mipmaps;X&&X.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ne.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ne.__webglFramebuffer);for(let ie=0;ie<s.length;ie++){if(S.resolveDepthBuffer&&(S.depthBuffer&&(H|=e.DEPTH_BUFFER_BIT),S.stencilBuffer&&S.resolveStencilBuffer&&(H|=e.STENCIL_BUFFER_BIT)),V){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ne.__webglColorRenderbuffer[ie]);const Se=i.get(s[ie]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Se,0)}e.blitFramebuffer(0,0,U,F,0,0,U,F,H,e.NEAREST),f===!0&&(ft.length=0,pt.length=0,ft.push(e.COLOR_ATTACHMENT0+ie),S.depthBuffer&&S.resolveDepthBuffer===!1&&(ft.push(J),pt.push(J),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,pt)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ft))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),V)for(let ie=0;ie<s.length;ie++){t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.RENDERBUFFER,ne.__webglColorRenderbuffer[ie]);const Se=i.get(s[ie]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.TEXTURE_2D,Se,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ne.__webglMultisampledFramebuffer)}else if(S.depthBuffer&&S.resolveDepthBuffer===!1&&f){const s=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[s])}}}function et(S){return Math.min(r.maxSamples,S.samples)}function lt(S){const s=i.get(S);return S.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&s.__useRenderToTexture!==!1}function b(S){const s=o.render.frame;g.get(S)!==s&&(g.set(S,s),S.update())}function St(S,s){const U=S.colorSpace,F=S.format,H=S.type;return S.isCompressedTexture===!0||S.isVideoTexture===!0||U!==Pt&&U!==nn&&(Je.getTransfer(U)===je?(F!==kt||H!==Ft)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qe("WebGLTextures: Unsupported texture color space:",U)),s}function ke(S){return typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement?(h.width=S.naturalWidth||S.width,h.height=S.naturalHeight||S.height):typeof VideoFrame<"u"&&S instanceof VideoFrame?(h.width=S.displayWidth,h.height=S.displayHeight):(h.width=S.width,h.height=S.height),h}this.allocateTextureUnit=K,this.resetTextureUnits=j,this.getTextureUnits=Z,this.setTextureUnits=W,this.setTexture2D=$,this.setTexture2DArray=le,this.setTexture3D=ge,this.setTextureCube=ve,this.rebindTextures=Ge,this.setupRenderTarget=Fe,this.updateRenderTargetMipmap=ct,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=Xe,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=lt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Dd(e,n){function t(i,r=nn){let a;const o=Je.getTransfer(r);if(i===Ft)return e.UNSIGNED_BYTE;if(i===ua)return e.UNSIGNED_SHORT_4_4_4_4;if(i===da)return e.UNSIGNED_SHORT_5_5_5_1;if(i===Vo)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===ko)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===Wo)return e.BYTE;if(i===zo)return e.SHORT;if(i===Wn)return e.UNSIGNED_SHORT;if(i===ma)return e.INT;if(i===sn)return e.UNSIGNED_INT;if(i===jt)return e.FLOAT;if(i===Jt)return e.HALF_FLOAT;if(i===Xo)return e.ALPHA;if(i===Ko)return e.RGB;if(i===kt)return e.RGBA;if(i===mn)return e.DEPTH_COMPONENT;if(i===un)return e.DEPTH_STENCIL;if(i===qo)return e.RED;if(i===fa)return e.RED_INTEGER;if(i===_n)return e.RG;if(i===la)return e.RG_INTEGER;if(i===ca)return e.RGBA_INTEGER;if(i===Qn||i===Jn||i===ei||i===ti)if(o===je)if(a=n.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===Qn)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Jn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ei)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ti)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=n.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===Qn)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Jn)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ei)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ti)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Wi||i===zi||i===Xi||i===Ki)if(a=n.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===Wi)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===zi)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Xi)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ki)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===qi||i===Yi||i===Zi||i===$i||i===ji||i===hi||i===Qi)if(a=n.get("WEBGL_compressed_texture_etc"),a!==null){if(i===qi||i===Yi)return o===je?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===Zi)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(i===$i)return a.COMPRESSED_R11_EAC;if(i===ji)return a.COMPRESSED_SIGNED_R11_EAC;if(i===hi)return a.COMPRESSED_RG11_EAC;if(i===Qi)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ji||i===er||i===tr||i===nr||i===ir||i===rr||i===ar||i===or||i===sr||i===cr||i===lr||i===fr||i===ur||i===dr)if(a=n.get("WEBGL_compressed_texture_astc"),a!==null){if(i===Ji)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===er)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===tr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===nr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ir)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===rr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ar)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===or)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===sr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===cr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===lr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===fr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ur)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===dr)return o===je?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===pr||i===hr||i===mr)if(a=n.get("EXT_texture_compression_bptc"),a!==null){if(i===pr)return o===je?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===hr)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===mr)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===_r||i===gr||i===mi||i===vr)if(a=n.get("EXT_texture_compression_rgtc"),a!==null){if(i===_r)return a.COMPRESSED_RED_RGTC1_EXT;if(i===gr)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===mi)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===vr)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ln?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const Id=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nd=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class yd{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new pa(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new Xt({vertexShader:Id,fragmentShader:Nd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ct(new ha(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Od extends so{constructor(n,t){super();const i=this;let r=null,a=1,o=null,c="local-floor",f=1,h=null,g=null,_=null,p=null,v=null,T=null;const w=typeof XRWebGLBinding<"u",d=new yd,l={},R=t.getContextAttributes();let C=null,E=null;const L=[],M=[],D=new vt;let m=null;const x=new bn;x.viewport=new xt;const O=new bn;O.viewport=new xt;const I=[x,O],G=new co;let j=null,Z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let te=L[q];return te===void 0&&(te=new jn,L[q]=te),te.getTargetRaySpace()},this.getControllerGrip=function(q){let te=L[q];return te===void 0&&(te=new jn,L[q]=te),te.getGripSpace()},this.getHand=function(q){let te=L[q];return te===void 0&&(te=new jn,L[q]=te),te.getHandSpace()};function W(q){const te=M.indexOf(q.inputSource);if(te===-1)return;const Q=L[te];Q!==void 0&&(Q.update(q.inputSource,q.frame,h||o),Q.dispatchEvent({type:q.type,data:q.inputSource}))}function K(){r.removeEventListener("select",W),r.removeEventListener("selectstart",W),r.removeEventListener("selectend",W),r.removeEventListener("squeeze",W),r.removeEventListener("squeezestart",W),r.removeEventListener("squeezeend",W),r.removeEventListener("end",K),r.removeEventListener("inputsourceschange",k);for(let q=0;q<L.length;q++){const te=M[q];te!==null&&(M[q]=null,L[q].disconnect(te))}j=null,Z=null,d.reset();for(const q in l)delete l[q];n.setRenderTarget(C),v=null,p=null,_=null,r=null,E=null,We.stop(),i.isPresenting=!1,n.setPixelRatio(m),n.setSize(D.width,D.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){a=q,i.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){c=q,i.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||o},this.setReferenceSpace=function(q){h=q},this.getBaseLayer=function(){return p!==null?p:v},this.getBinding=function(){return _===null&&w&&(_=new XRWebGLBinding(r,t)),_},this.getFrame=function(){return T},this.getSession=function(){return r},this.setSession=async function(q){if(r=q,r!==null){if(C=n.getRenderTarget(),r.addEventListener("select",W),r.addEventListener("selectstart",W),r.addEventListener("selectend",W),r.addEventListener("squeeze",W),r.addEventListener("squeezestart",W),r.addEventListener("squeezeend",W),r.addEventListener("end",K),r.addEventListener("inputsourceschange",k),R.xrCompatible!==!0&&await t.makeXRCompatible(),m=n.getPixelRatio(),n.getSize(D),w&&"createProjectionLayer"in XRWebGLBinding.prototype){let Q=null,be=null,Pe=null;R.depth&&(Pe=R.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Q=R.stencil?un:mn,be=R.stencil?Ln:sn);const Ae={colorFormat:t.RGBA8,depthFormat:Pe,scaleFactor:a};_=this.getBinding(),p=_.createProjectionLayer(Ae),r.updateRenderState({layers:[p]}),n.setPixelRatio(1),n.setSize(p.textureWidth,p.textureHeight,!1),E=new Ht(p.textureWidth,p.textureHeight,{format:kt,type:Ft,depthTexture:new Pn(p.textureWidth,p.textureHeight,be,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:R.stencil,colorSpace:n.outputColorSpace,samples:R.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{const Q={antialias:R.antialias,alpha:!0,depth:R.depth,stencil:R.stencil,framebufferScaleFactor:a};v=new XRWebGLLayer(r,t,Q),r.updateRenderState({baseLayer:v}),n.setPixelRatio(1),n.setSize(v.framebufferWidth,v.framebufferHeight,!1),E=new Ht(v.framebufferWidth,v.framebufferHeight,{format:kt,type:Ft,colorSpace:n.outputColorSpace,stencilBuffer:R.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(f),h=null,o=await r.requestReferenceSpace(c),We.setContext(r),We.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function k(q){for(let te=0;te<q.removed.length;te++){const Q=q.removed[te],be=M.indexOf(Q);be>=0&&(M[be]=null,L[be].disconnect(Q))}for(let te=0;te<q.added.length;te++){const Q=q.added[te];let be=M.indexOf(Q);if(be===-1){for(let Ae=0;Ae<L.length;Ae++)if(Ae>=M.length){M.push(Q),be=Ae;break}else if(M[Ae]===null){M[Ae]=Q,be=Ae;break}if(be===-1)break}const Pe=L[be];Pe&&Pe.connect(Q)}}const $=new Ce,le=new Ce;function ge(q,te,Q){$.setFromMatrixPosition(te.matrixWorld),le.setFromMatrixPosition(Q.matrixWorld);const be=$.distanceTo(le),Pe=te.projectionMatrix.elements,Ae=Q.projectionMatrix.elements,it=Pe[14]/(Pe[10]-1),ye=Pe[14]/(Pe[10]+1),Xe=(Pe[9]+1)/Pe[5],Ge=(Pe[9]-1)/Pe[5],Fe=(Pe[8]-1)/Pe[0],ct=(Ae[8]+1)/Ae[0],ft=it*Fe,pt=it*ct,ht=be/(-Fe+ct),et=ht*-Fe;if(te.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(et),q.translateZ(ht),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Pe[10]===-1)q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse);else{const lt=it+ht,b=ye+ht,St=ft-et,ke=pt+(be-et),S=Xe*ye/b*lt,s=Ge*ye/b*lt;q.projectionMatrix.makePerspective(St,ke,S,s,lt,b),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function ve(q,te){te===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(te.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(r===null)return;let te=q.near,Q=q.far;d.texture!==null&&(d.depthNear>0&&(te=d.depthNear),d.depthFar>0&&(Q=d.depthFar)),G.near=O.near=x.near=te,G.far=O.far=x.far=Q,(j!==G.near||Z!==G.far)&&(r.updateRenderState({depthNear:G.near,depthFar:G.far}),j=G.near,Z=G.far),G.layers.mask=q.layers.mask|6,x.layers.mask=G.layers.mask&-5,O.layers.mask=G.layers.mask&-3;const be=q.parent,Pe=G.cameras;ve(G,be);for(let Ae=0;Ae<Pe.length;Ae++)ve(Pe[Ae],be);Pe.length===2?ge(G,x,O):G.projectionMatrix.copy(x.projectionMatrix),xe(q,G,be)};function xe(q,te,Q){Q===null?q.matrix.copy(te.matrixWorld):(q.matrix.copy(Q.matrixWorld),q.matrix.invert(),q.matrix.multiply(te.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=lo*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return G},this.getFoveation=function(){if(!(p===null&&v===null))return f},this.setFoveation=function(q){f=q,p!==null&&(p.fixedFoveation=q),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=q)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(G)},this.getCameraTexture=function(q){return l[q]};let Ye=null;function st(q,te){if(g=te.getViewerPose(h||o),T=te,g!==null){const Q=g.views;v!==null&&(n.setRenderTargetFramebuffer(E,v.framebuffer),n.setRenderTarget(E));let be=!1;Q.length!==G.cameras.length&&(G.cameras.length=0,be=!0);for(let ye=0;ye<Q.length;ye++){const Xe=Q[ye];let Ge=null;if(v!==null)Ge=v.getViewport(Xe);else{const ct=_.getViewSubImage(p,Xe);Ge=ct.viewport,ye===0&&(n.setRenderTargetTextures(E,ct.colorTexture,ct.depthStencilTexture),n.setRenderTarget(E))}let Fe=I[ye];Fe===void 0&&(Fe=new bn,Fe.layers.enable(ye),Fe.viewport=new xt,I[ye]=Fe),Fe.matrix.fromArray(Xe.transform.matrix),Fe.matrix.decompose(Fe.position,Fe.quaternion,Fe.scale),Fe.projectionMatrix.fromArray(Xe.projectionMatrix),Fe.projectionMatrixInverse.copy(Fe.projectionMatrix).invert(),Fe.viewport.set(Ge.x,Ge.y,Ge.width,Ge.height),ye===0&&(G.matrix.copy(Fe.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale)),be===!0&&G.cameras.push(Fe)}const Pe=r.enabledFeatures;if(Pe&&Pe.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&w){_=i.getBinding();const ye=_.getDepthInformation(Q[0]);ye&&ye.isValid&&ye.texture&&d.init(ye,r.renderState)}if(Pe&&Pe.includes("camera-access")&&w){n.state.unbindTexture(),_=i.getBinding();for(let ye=0;ye<Q.length;ye++){const Xe=Q[ye].camera;if(Xe){let Ge=l[Xe];Ge||(Ge=new pa,l[Xe]=Ge);const Fe=_.getCameraImage(Xe);Ge.sourceTexture=Fe}}}}for(let Q=0;Q<L.length;Q++){const be=M[Q],Pe=L[Q];be!==null&&Pe!==void 0&&Pe.update(be,te,h||o)}Ye&&Ye(q,te),te.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:te}),T=null}const We=new ya;We.setAnimationLoop(st),this.setAnimationLoop=function(q){Ye=q},this.dispose=function(){}}}const Fd=new Vt,ka=new Oe;ka.set(-1,0,0,0,1,0,0,0,1);function Bd(e,n){function t(d,l){d.matrixAutoUpdate===!0&&d.updateMatrix(),l.value.copy(d.matrix)}function i(d,l){l.color.getRGB(d.fogColor.value,ga(e)),l.isFog?(d.fogNear.value=l.near,d.fogFar.value=l.far):l.isFogExp2&&(d.fogDensity.value=l.density)}function r(d,l,R,C,E){l.isNodeMaterial?l.uniformsNeedUpdate=!1:l.isMeshBasicMaterial?a(d,l):l.isMeshLambertMaterial?(a(d,l),l.envMap&&(d.envMapIntensity.value=l.envMapIntensity)):l.isMeshToonMaterial?(a(d,l),_(d,l)):l.isMeshPhongMaterial?(a(d,l),g(d,l),l.envMap&&(d.envMapIntensity.value=l.envMapIntensity)):l.isMeshStandardMaterial?(a(d,l),p(d,l),l.isMeshPhysicalMaterial&&v(d,l,E)):l.isMeshMatcapMaterial?(a(d,l),T(d,l)):l.isMeshDepthMaterial?a(d,l):l.isMeshDistanceMaterial?(a(d,l),w(d,l)):l.isMeshNormalMaterial?a(d,l):l.isLineBasicMaterial?(o(d,l),l.isLineDashedMaterial&&c(d,l)):l.isPointsMaterial?f(d,l,R,C):l.isSpriteMaterial?h(d,l):l.isShadowMaterial?(d.color.value.copy(l.color),d.opacity.value=l.opacity):l.isShaderMaterial&&(l.uniformsNeedUpdate=!1)}function a(d,l){d.opacity.value=l.opacity,l.color&&d.diffuse.value.copy(l.color),l.emissive&&d.emissive.value.copy(l.emissive).multiplyScalar(l.emissiveIntensity),l.map&&(d.map.value=l.map,t(l.map,d.mapTransform)),l.alphaMap&&(d.alphaMap.value=l.alphaMap,t(l.alphaMap,d.alphaMapTransform)),l.bumpMap&&(d.bumpMap.value=l.bumpMap,t(l.bumpMap,d.bumpMapTransform),d.bumpScale.value=l.bumpScale,l.side===Tt&&(d.bumpScale.value*=-1)),l.normalMap&&(d.normalMap.value=l.normalMap,t(l.normalMap,d.normalMapTransform),d.normalScale.value.copy(l.normalScale),l.side===Tt&&d.normalScale.value.negate()),l.displacementMap&&(d.displacementMap.value=l.displacementMap,t(l.displacementMap,d.displacementMapTransform),d.displacementScale.value=l.displacementScale,d.displacementBias.value=l.displacementBias),l.emissiveMap&&(d.emissiveMap.value=l.emissiveMap,t(l.emissiveMap,d.emissiveMapTransform)),l.specularMap&&(d.specularMap.value=l.specularMap,t(l.specularMap,d.specularMapTransform)),l.alphaTest>0&&(d.alphaTest.value=l.alphaTest);const R=n.get(l),C=R.envMap,E=R.envMapRotation;C&&(d.envMap.value=C,d.envMapRotation.value.setFromMatrix4(Fd.makeRotationFromEuler(E)).transpose(),C.isCubeTexture&&C.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(ka),d.reflectivity.value=l.reflectivity,d.ior.value=l.ior,d.refractionRatio.value=l.refractionRatio),l.lightMap&&(d.lightMap.value=l.lightMap,d.lightMapIntensity.value=l.lightMapIntensity,t(l.lightMap,d.lightMapTransform)),l.aoMap&&(d.aoMap.value=l.aoMap,d.aoMapIntensity.value=l.aoMapIntensity,t(l.aoMap,d.aoMapTransform))}function o(d,l){d.diffuse.value.copy(l.color),d.opacity.value=l.opacity,l.map&&(d.map.value=l.map,t(l.map,d.mapTransform))}function c(d,l){d.dashSize.value=l.dashSize,d.totalSize.value=l.dashSize+l.gapSize,d.scale.value=l.scale}function f(d,l,R,C){d.diffuse.value.copy(l.color),d.opacity.value=l.opacity,d.size.value=l.size*R,d.scale.value=C*.5,l.map&&(d.map.value=l.map,t(l.map,d.uvTransform)),l.alphaMap&&(d.alphaMap.value=l.alphaMap,t(l.alphaMap,d.alphaMapTransform)),l.alphaTest>0&&(d.alphaTest.value=l.alphaTest)}function h(d,l){d.diffuse.value.copy(l.color),d.opacity.value=l.opacity,d.rotation.value=l.rotation,l.map&&(d.map.value=l.map,t(l.map,d.mapTransform)),l.alphaMap&&(d.alphaMap.value=l.alphaMap,t(l.alphaMap,d.alphaMapTransform)),l.alphaTest>0&&(d.alphaTest.value=l.alphaTest)}function g(d,l){d.specular.value.copy(l.specular),d.shininess.value=Math.max(l.shininess,1e-4)}function _(d,l){l.gradientMap&&(d.gradientMap.value=l.gradientMap)}function p(d,l){d.metalness.value=l.metalness,l.metalnessMap&&(d.metalnessMap.value=l.metalnessMap,t(l.metalnessMap,d.metalnessMapTransform)),d.roughness.value=l.roughness,l.roughnessMap&&(d.roughnessMap.value=l.roughnessMap,t(l.roughnessMap,d.roughnessMapTransform)),l.envMap&&(d.envMapIntensity.value=l.envMapIntensity)}function v(d,l,R){d.ior.value=l.ior,l.sheen>0&&(d.sheenColor.value.copy(l.sheenColor).multiplyScalar(l.sheen),d.sheenRoughness.value=l.sheenRoughness,l.sheenColorMap&&(d.sheenColorMap.value=l.sheenColorMap,t(l.sheenColorMap,d.sheenColorMapTransform)),l.sheenRoughnessMap&&(d.sheenRoughnessMap.value=l.sheenRoughnessMap,t(l.sheenRoughnessMap,d.sheenRoughnessMapTransform))),l.clearcoat>0&&(d.clearcoat.value=l.clearcoat,d.clearcoatRoughness.value=l.clearcoatRoughness,l.clearcoatMap&&(d.clearcoatMap.value=l.clearcoatMap,t(l.clearcoatMap,d.clearcoatMapTransform)),l.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=l.clearcoatRoughnessMap,t(l.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),l.clearcoatNormalMap&&(d.clearcoatNormalMap.value=l.clearcoatNormalMap,t(l.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(l.clearcoatNormalScale),l.side===Tt&&d.clearcoatNormalScale.value.negate())),l.dispersion>0&&(d.dispersion.value=l.dispersion),l.iridescence>0&&(d.iridescence.value=l.iridescence,d.iridescenceIOR.value=l.iridescenceIOR,d.iridescenceThicknessMinimum.value=l.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=l.iridescenceThicknessRange[1],l.iridescenceMap&&(d.iridescenceMap.value=l.iridescenceMap,t(l.iridescenceMap,d.iridescenceMapTransform)),l.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=l.iridescenceThicknessMap,t(l.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),l.transmission>0&&(d.transmission.value=l.transmission,d.transmissionSamplerMap.value=R.texture,d.transmissionSamplerSize.value.set(R.width,R.height),l.transmissionMap&&(d.transmissionMap.value=l.transmissionMap,t(l.transmissionMap,d.transmissionMapTransform)),d.thickness.value=l.thickness,l.thicknessMap&&(d.thicknessMap.value=l.thicknessMap,t(l.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=l.attenuationDistance,d.attenuationColor.value.copy(l.attenuationColor)),l.anisotropy>0&&(d.anisotropyVector.value.set(l.anisotropy*Math.cos(l.anisotropyRotation),l.anisotropy*Math.sin(l.anisotropyRotation)),l.anisotropyMap&&(d.anisotropyMap.value=l.anisotropyMap,t(l.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=l.specularIntensity,d.specularColor.value.copy(l.specularColor),l.specularColorMap&&(d.specularColorMap.value=l.specularColorMap,t(l.specularColorMap,d.specularColorMapTransform)),l.specularIntensityMap&&(d.specularIntensityMap.value=l.specularIntensityMap,t(l.specularIntensityMap,d.specularIntensityMapTransform))}function T(d,l){l.matcap&&(d.matcap.value=l.matcap)}function w(d,l){const R=n.get(l).light;d.referencePosition.value.setFromMatrixPosition(R.matrixWorld),d.nearDistance.value=R.shadow.camera.near,d.farDistance.value=R.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Gd(e,n,t,i){let r={},a={},o=[];const c=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function f(E,L){const M=L.program;i.uniformBlockBinding(E,M)}function h(E,L){let M=r[E.id];M===void 0&&(d(E),M=g(E),r[E.id]=M,E.addEventListener("dispose",R));const D=L.program;i.updateUBOMapping(E,D);const m=n.render.frame;a[E.id]!==m&&(p(E),a[E.id]=m)}function g(E){const L=_();E.__bindingPointIndex=L;const M=e.createBuffer(),D=E.__size,m=E.usage;return e.bindBuffer(e.UNIFORM_BUFFER,M),e.bufferData(e.UNIFORM_BUFFER,D,m),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,L,M),M}function _(){for(let E=0;E<c;E++)if(o.indexOf(E)===-1)return o.push(E),E;return Qe("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(E){const L=r[E.id],M=E.uniforms,D=E.__cache;e.bindBuffer(e.UNIFORM_BUFFER,L);for(let m=0,x=M.length;m<x;m++){const O=M[m];if(Array.isArray(O))for(let I=0,G=O.length;I<G;I++)v(O[I],m,I,D);else v(O,m,0,D)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function v(E,L,M,D){if(w(E,L,M,D)===!0){const m=E.__offset,x=E.value;if(Array.isArray(x)){let O=0;for(let I=0;I<x.length;I++){const G=x[I],j=l(G);T(G,E.__data,O),typeof G!="number"&&typeof G!="boolean"&&!G.isMatrix3&&!ArrayBuffer.isView(G)&&(O+=j.storage/Float32Array.BYTES_PER_ELEMENT)}}else T(x,E.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,m,E.__data)}}function T(E,L,M){typeof E=="number"||typeof E=="boolean"?L[0]=E:E.isMatrix3?(L[0]=E.elements[0],L[1]=E.elements[1],L[2]=E.elements[2],L[3]=0,L[4]=E.elements[3],L[5]=E.elements[4],L[6]=E.elements[5],L[7]=0,L[8]=E.elements[6],L[9]=E.elements[7],L[10]=E.elements[8],L[11]=0):ArrayBuffer.isView(E)?L.set(new E.constructor(E.buffer,E.byteOffset,L.length)):E.toArray(L,M)}function w(E,L,M,D){const m=E.value,x=L+"_"+M;if(D[x]===void 0)return typeof m=="number"||typeof m=="boolean"?D[x]=m:ArrayBuffer.isView(m)?D[x]=m.slice():D[x]=m.clone(),!0;{const O=D[x];if(typeof m=="number"||typeof m=="boolean"){if(O!==m)return D[x]=m,!0}else{if(ArrayBuffer.isView(m))return!0;if(O.equals(m)===!1)return O.copy(m),!0}}return!1}function d(E){const L=E.uniforms;let M=0;const D=16;for(let x=0,O=L.length;x<O;x++){const I=Array.isArray(L[x])?L[x]:[L[x]];for(let G=0,j=I.length;G<j;G++){const Z=I[G],W=Array.isArray(Z.value)?Z.value:[Z.value];for(let K=0,k=W.length;K<k;K++){const $=W[K],le=l($),ge=M%D,ve=ge%le.boundary,xe=ge+ve;M+=ve,xe!==0&&D-xe<le.storage&&(M+=D-xe),Z.__data=new Float32Array(le.storage/Float32Array.BYTES_PER_ELEMENT),Z.__offset=M,M+=le.storage}}}const m=M%D;return m>0&&(M+=D-m),E.__size=M,E.__cache={},this}function l(E){const L={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(L.boundary=4,L.storage=4):E.isVector2?(L.boundary=8,L.storage=8):E.isVector3||E.isColor?(L.boundary=16,L.storage=12):E.isVector4?(L.boundary=16,L.storage=16):E.isMatrix3?(L.boundary=48,L.storage=48):E.isMatrix4?(L.boundary=64,L.storage=64):E.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(L.boundary=16,L.storage=E.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",E),L}function R(E){const L=E.target;L.removeEventListener("dispose",R);const M=o.indexOf(L.__bindingPointIndex);o.splice(M,1),e.deleteBuffer(r[L.id]),delete r[L.id],delete a[L.id]}function C(){for(const E in r)e.deleteBuffer(r[E]);o=[],r={},a={}}return{bind:f,update:h,dispose:C}}const Hd=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let It=null;function Vd(){return It===null&&(It=new fo(Hd,16,16,_n,Jt),It.name="DFG_LUT",It.minFilter=gt,It.magFilter=gt,It.wrapS=Vn,It.wrapT=Vn,It.generateMipmaps=!1,It.needsUpdate=!0),It}class Dp{constructor(n={}){const{canvas:t=io(),context:i=null,depth:r=!0,stencil:a=!1,alpha:o=!1,antialias:c=!1,premultipliedAlpha:f=!0,preserveDrawingBuffer:h=!1,powerPreference:g="default",failIfMajorPerformanceCaveat:_=!1,reversedDepthBuffer:p=!1,outputBufferType:v=Ft}=n;this.isWebGLRenderer=!0;let T;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");T=i.getContextAttributes().alpha}else T=o;const w=v,d=new Set([ca,la,fa]),l=new Set([Ft,sn,Wn,Ln,ua,da]),R=new Uint32Array(4),C=new Int32Array(4),E=new Ce;let L=null,M=null;const D=[],m=[];let x=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Gt,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const O=this;let I=!1,G=null,j=null,Z=null,W=null;this._outputColorSpace=on;let K=0,k=0,$=null,le=-1,ge=null;const ve=new xt,xe=new xt;let Ye=null;const st=new He(0);let We=0,q=t.width,te=t.height,Q=1,be=null,Pe=null;const Ae=new xt(0,0,q,te),it=new xt(0,0,q,te);let ye=!1;const Xe=new aa;let Ge=!1,Fe=!1;const ct=new Vt,ft=new Ce,pt=new xt,ht={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let et=!1;function lt(){return $===null?Q:1}let b=i;function St(u,P){return t.getContext(u,P)}try{const u={alpha:!0,depth:r,stencil:a,antialias:c,premultipliedAlpha:f,preserveDrawingBuffer:h,powerPreference:g,failIfMajorPerformanceCaveat:_};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ro}`),t.addEventListener("webglcontextlost",tt,!1),t.addEventListener("webglcontextrestored",Ze,!1),t.addEventListener("webglcontextcreationerror",wt,!1),b===null){const P="webgl2";if(b=St(P,u),b===null)throw St(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}}catch(u){throw Qe("WebGLRenderer: "+u.message),u}let ke,S,s,U,F,H,J,ne,V,X,ie,Se,oe,re,Te,Re,Le,A,ee,z,ae,ue,Y;function _e(){ke=new Vf(b),ke.init(),ae=new Dd(b,ke),S=new If(b,ke,n,ae),s=new wd(b,ke),S.reversedDepthBuffer&&p&&s.buffers.depth.setReversed(!0),j=b.createFramebuffer(),Z=b.createFramebuffer(),W=b.createFramebuffer(),U=new zf(b),F=new _d,H=new Ud(b,ke,s,F,S,ae,U),J=new Hf(O),ne=new qs(b),ue=new Uf(b,ne),V=new kf(b,ne,U,ue),X=new Kf(b,V,ne,ue,U),A=new Xf(b,S,H),Te=new Nf(F),ie=new md(O,J,ke,S,ue,Te),Se=new Bd(O,F),oe=new vd,re=new Ad(ke),Le=new wf(O,J,s,X,T,f),Re=new Ld(O,X,S),Y=new Gd(b,U,S,s),ee=new Df(b,ke,U),z=new Wf(b,ke,U),U.programs=ie.programs,O.capabilities=S,O.extensions=ke,O.properties=F,O.renderLists=oe,O.shadowMap=Re,O.state=s,O.info=U}_e(),w!==Ft&&(x=new Yf(w,t.width,t.height,c,r,a));const he=new Od(O,b);this.xr=he,this.getContext=function(){return b},this.getContextAttributes=function(){return b.getContextAttributes()},this.forceContextLoss=function(){const u=ke.get("WEBGL_lose_context");u&&u.loseContext()},this.forceContextRestore=function(){const u=ke.get("WEBGL_lose_context");u&&u.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(u){u!==void 0&&(Q=u,this.setSize(q,te,!1))},this.getSize=function(u){return u.set(q,te)},this.setSize=function(u,P,B=!0){if(he.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}q=u,te=P,t.width=Math.floor(u*Q),t.height=Math.floor(P*Q),B===!0&&(t.style.width=u+"px",t.style.height=P+"px"),x!==null&&x.setSize(t.width,t.height),this.setViewport(0,0,u,P)},this.getDrawingBufferSize=function(u){return u.set(q*Q,te*Q).floor()},this.setDrawingBufferSize=function(u,P,B){q=u,te=P,Q=B,t.width=Math.floor(u*B),t.height=Math.floor(P*B),this.setViewport(0,0,u,P)},this.setEffects=function(u){if(w===Ft){Qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(u){for(let P=0;P<u.length;P++)if(u[P].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}x.setEffects(u||[])},this.getCurrentViewport=function(u){return u.copy(ve)},this.getViewport=function(u){return u.copy(Ae)},this.setViewport=function(u,P,B,N){u.isVector4?Ae.set(u.x,u.y,u.z,u.w):Ae.set(u,P,B,N),s.viewport(ve.copy(Ae).multiplyScalar(Q).round())},this.getScissor=function(u){return u.copy(it)},this.setScissor=function(u,P,B,N){u.isVector4?it.set(u.x,u.y,u.z,u.w):it.set(u,P,B,N),s.scissor(xe.copy(it).multiplyScalar(Q).round())},this.getScissorTest=function(){return ye},this.setScissorTest=function(u){s.setScissorTest(ye=u)},this.setOpaqueSort=function(u){be=u},this.setTransparentSort=function(u){Pe=u},this.getClearColor=function(u){return u.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor(...arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha(...arguments)},this.clear=function(u=!0,P=!0,B=!0){let N=0;if(u){let y=!1;if($!==null){const fe=$.texture.format;y=d.has(fe)}if(y){const fe=$.texture.type,pe=l.has(fe),ce=Le.getClearColor(),me=Le.getClearAlpha(),Ee=ce.r,we=ce.g,De=ce.b;pe?(R[0]=Ee,R[1]=we,R[2]=De,R[3]=me,b.clearBufferuiv(b.COLOR,0,R)):(C[0]=Ee,C[1]=we,C[2]=De,C[3]=me,b.clearBufferiv(b.COLOR,0,C))}else N|=b.COLOR_BUFFER_BIT}P&&(N|=b.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),B&&(N|=b.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N!==0&&b.clear(N)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(u){u.setRenderer(this),G=u},this.dispose=function(){t.removeEventListener("webglcontextlost",tt,!1),t.removeEventListener("webglcontextrestored",Ze,!1),t.removeEventListener("webglcontextcreationerror",wt,!1),Le.dispose(),oe.dispose(),re.dispose(),F.dispose(),J.dispose(),X.dispose(),ue.dispose(),Y.dispose(),ie.dispose(),he.dispose(),he.removeEventListener("sessionstart",Ui),he.removeEventListener("sessionend",Di),en.stop()};function tt(u){u.preventDefault(),Gi("WebGLRenderer: Context Lost."),I=!0}function Ze(){Gi("WebGLRenderer: Context Restored."),I=!1;const u=U.autoReset,P=Re.enabled,B=Re.autoUpdate,N=Re.needsUpdate,y=Re.type;_e(),U.autoReset=u,Re.enabled=P,Re.autoUpdate=B,Re.needsUpdate=N,Re.type=y}function wt(u){Qe("WebGLRenderer: A WebGL context could not be created. Reason: ",u.statusMessage)}function Ut(u){const P=u.target;P.removeEventListener("dispose",Ut),$a(P)}function $a(u){ja(u),F.remove(u)}function ja(u){const P=F.get(u).programs;P!==void 0&&(P.forEach(function(B){ie.releaseProgram(B)}),u.isShaderMaterial&&ie.releaseShaderCache(u))}this.renderBufferDirect=function(u,P,B,N,y,fe){P===null&&(P=ht);const pe=y.isMesh&&y.matrixWorld.determinantAffine()<0,ce=eo(u,P,B,N,y);s.setMaterial(N,pe);let me=B.index,Ee=1;if(N.wireframe===!0){if(me=V.getWireframeAttribute(B),me===void 0)return;Ee=2}const we=B.drawRange,De=B.attributes.position;let Me=we.start*Ee,ze=(we.start+we.count)*Ee;fe!==null&&(Me=Math.max(Me,fe.start*Ee),ze=Math.min(ze,(fe.start+fe.count)*Ee)),me!==null?(Me=Math.max(Me,0),ze=Math.min(ze,me.count)):De!=null&&(Me=Math.max(Me,0),ze=Math.min(ze,De.count));const rt=ze-Me;if(rt<0||rt===1/0)return;ue.setup(y,N,ce,B,me);let nt,Ke=ee;if(me!==null&&(nt=ne.get(me),Ke=z,Ke.setIndex(nt)),y.isMesh)N.wireframe===!0?(s.setLineWidth(N.wireframeLinewidth*lt()),Ke.setMode(b.LINES)):Ke.setMode(b.TRIANGLES);else if(y.isLine){let _t=N.linewidth;_t===void 0&&(_t=1),s.setLineWidth(_t*lt()),y.isLineSegments?Ke.setMode(b.LINES):y.isLineLoop?Ke.setMode(b.LINE_LOOP):Ke.setMode(b.LINE_STRIP)}else y.isPoints?Ke.setMode(b.POINTS):y.isSprite&&Ke.setMode(b.TRIANGLES);if(y.isBatchedMesh)if(ke.get("WEBGL_multi_draw"))Ke.renderMultiDraw(y._multiDrawStarts,y._multiDrawCounts,y._multiDrawCount);else{const _t=y._multiDrawStarts,de=y._multiDrawCounts,Mt=y._multiDrawCount,Be=me?ne.get(me).bytesPerElement:1,At=F.get(N).currentProgram.getUniforms();for(let Dt=0;Dt<Mt;Dt++)At.setValue(b,"_gl_DrawID",Dt),Ke.render(_t[Dt]/Be,de[Dt])}else if(y.isInstancedMesh)Ke.renderInstances(Me,rt,y.count);else if(B.isInstancedBufferGeometry){const _t=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,de=Math.min(B.instanceCount,_t);Ke.renderInstances(Me,rt,de)}else Ke.render(Me,rt)};function wi(u,P,B){u.transparent===!0&&u.side===Bt&&u.forceSinglePass===!1?(u.side=Tt,u.needsUpdate=!0,In(u,P,B),u.side=hn,u.needsUpdate=!0,In(u,P,B),u.side=Bt):In(u,P,B)}this.compile=function(u,P,B=null){B===null&&(B=u),M=re.get(B),M.init(P),m.push(M),B.traverseVisible(function(y){y.isLight&&y.layers.test(P.layers)&&(M.pushLight(y),y.castShadow&&M.pushShadow(y))}),u!==B&&u.traverseVisible(function(y){y.isLight&&y.layers.test(P.layers)&&(M.pushLight(y),y.castShadow&&M.pushShadow(y))}),M.setupLights();const N=new Set;return u.traverse(function(y){if(!(y.isMesh||y.isPoints||y.isLine||y.isSprite))return;const fe=y.material;if(fe)if(Array.isArray(fe))for(let pe=0;pe<fe.length;pe++){const ce=fe[pe];wi(ce,B,y),N.add(ce)}else wi(fe,B,y),N.add(fe)}),M=m.pop(),N},this.compileAsync=function(u,P,B=null){const N=this.compile(u,P,B);return new Promise(y=>{function fe(){if(N.forEach(function(pe){F.get(pe).currentProgram.isReady()&&N.delete(pe)}),N.size===0){y(u);return}setTimeout(fe,10)}ke.get("KHR_parallel_shader_compile")!==null?fe():setTimeout(fe,10)})};let Zn=null;function Qa(u){Zn&&Zn(u)}function Ui(){en.stop()}function Di(){en.start()}const en=new ya;en.setAnimationLoop(Qa),typeof self<"u"&&en.setContext(self),this.setAnimationLoop=function(u){Zn=u,he.setAnimationLoop(u),u===null?en.stop():en.start()},he.addEventListener("sessionstart",Ui),he.addEventListener("sessionend",Di),this.render=function(u,P){if(P!==void 0&&P.isCamera!==!0){Qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;G!==null&&G.renderStart(u,P);const B=he.enabled===!0&&he.isPresenting===!0,N=x!==null&&($===null||B)&&x.begin(O,$);if(u.matrixWorldAutoUpdate===!0&&u.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(x===null||x.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(P),P=he.getCamera()),u.isScene===!0&&u.onBeforeRender(O,u,P,$),M=re.get(u,m.length),M.init(P),M.state.textureUnits=H.getTextureUnits(),m.push(M),ct.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),Xe.setFromProjectionMatrix(ct,Hi,P.reversedDepth),Fe=this.localClippingEnabled,Ge=Te.init(this.clippingPlanes,Fe),L=oe.get(u,D.length),L.init(),D.push(L),he.enabled===!0&&he.isPresenting===!0){const pe=O.xr.getDepthSensingMesh();pe!==null&&$n(pe,P,-1/0,O.sortObjects)}$n(u,P,0,O.sortObjects),L.finish(),O.sortObjects===!0&&L.sort(be,Pe,P.reversedDepth),et=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,et&&Le.addToRenderList(L,u),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Ge===!0&&Te.beginShadows();const y=M.state.shadowsArray;if(Re.render(y,u,P),Ge===!0&&Te.endShadows(),(N&&x.hasRenderPass())===!1){const pe=L.opaque,ce=L.transmissive;if(M.setupLights(),P.isArrayCamera){const me=P.cameras;if(ce.length>0)for(let Ee=0,we=me.length;Ee<we;Ee++){const De=me[Ee];Ni(pe,ce,u,De)}et&&Le.render(u);for(let Ee=0,we=me.length;Ee<we;Ee++){const De=me[Ee];Ii(L,u,De,De.viewport)}}else ce.length>0&&Ni(pe,ce,u,P),et&&Le.render(u),Ii(L,u,P)}$!==null&&k===0&&(H.updateMultisampleRenderTarget($),H.updateRenderTargetMipmap($)),N&&x.end(O),u.isScene===!0&&u.onAfterRender(O,u,P),ue.resetDefaultState(),le=-1,ge=null,m.pop(),m.length>0?(M=m[m.length-1],H.setTextureUnits(M.state.textureUnits),Ge===!0&&Te.setGlobalState(O.clippingPlanes,M.state.camera)):M=null,D.pop(),D.length>0?L=D[D.length-1]:L=null,G!==null&&G.renderEnd()};function $n(u,P,B,N){if(u.visible===!1)return;if(u.layers.test(P.layers)){if(u.isGroup)B=u.renderOrder;else if(u.isLOD)u.autoUpdate===!0&&u.update(P);else if(u.isLightProbeGrid)M.pushLightProbeGrid(u);else if(u.isLight)M.pushLight(u),u.castShadow&&M.pushShadow(u);else if(u.isSprite){if(!u.frustumCulled||Xe.intersectsSprite(u)){N&&pt.setFromMatrixPosition(u.matrixWorld).applyMatrix4(ct);const pe=X.update(u),ce=u.material;ce.visible&&L.push(u,pe,ce,B,pt.z,null)}}else if((u.isMesh||u.isLine||u.isPoints)&&(!u.frustumCulled||Xe.intersectsObject(u))){const pe=X.update(u),ce=u.material;if(N&&(u.boundingSphere!==void 0?(u.boundingSphere===null&&u.computeBoundingSphere(),pt.copy(u.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),pt.copy(pe.boundingSphere.center)),pt.applyMatrix4(u.matrixWorld).applyMatrix4(ct)),Array.isArray(ce)){const me=pe.groups;for(let Ee=0,we=me.length;Ee<we;Ee++){const De=me[Ee],Me=ce[De.materialIndex];Me&&Me.visible&&L.push(u,pe,Me,B,pt.z,De)}}else ce.visible&&L.push(u,pe,ce,B,pt.z,null)}}const fe=u.children;for(let pe=0,ce=fe.length;pe<ce;pe++)$n(fe[pe],P,B,N)}function Ii(u,P,B,N){const{opaque:y,transmissive:fe,transparent:pe}=u;M.setupLightsView(B),Ge===!0&&Te.setGlobalState(O.clippingPlanes,B),N&&s.viewport(ve.copy(N)),y.length>0&&Dn(y,P,B),fe.length>0&&Dn(fe,P,B),pe.length>0&&Dn(pe,P,B),s.buffers.depth.setTest(!0),s.buffers.depth.setMask(!0),s.buffers.color.setMask(!0),s.setPolygonOffset(!1)}function Ni(u,P,B,N){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[N.id]===void 0){const Me=ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[N.id]=new Ht(1,1,{generateMipmaps:!0,type:Me?Jt:Ft,minFilter:$t,samples:Math.max(4,S.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Je.workingColorSpace})}const fe=M.state.transmissionRenderTarget[N.id],pe=N.viewport||ve;fe.setSize(pe.z*O.transmissionResolutionScale,pe.w*O.transmissionResolutionScale);const ce=O.getRenderTarget(),me=O.getActiveCubeFace(),Ee=O.getActiveMipmapLevel();O.setRenderTarget(fe),O.getClearColor(st),We=O.getClearAlpha(),We<1&&O.setClearColor(16777215,.5),O.clear(),et&&Le.render(B);const we=O.toneMapping;O.toneMapping=Gt;const De=N.viewport;if(N.viewport!==void 0&&(N.viewport=void 0),M.setupLightsView(N),Ge===!0&&Te.setGlobalState(O.clippingPlanes,N),Dn(u,B,N),H.updateMultisampleRenderTarget(fe),H.updateRenderTargetMipmap(fe),ke.has("WEBGL_multisampled_render_to_texture")===!1){let Me=!1;for(let ze=0,rt=P.length;ze<rt;ze++){const nt=P[ze],{object:Ke,geometry:_t,material:de,group:Mt}=nt;if(de.side===Bt&&Ke.layers.test(N.layers)){const Be=de.side;de.side=Tt,de.needsUpdate=!0,yi(Ke,B,N,_t,de,Mt),de.side=Be,de.needsUpdate=!0,Me=!0}}Me===!0&&(H.updateMultisampleRenderTarget(fe),H.updateRenderTargetMipmap(fe))}O.setRenderTarget(ce,me,Ee),O.setClearColor(st,We),De!==void 0&&(N.viewport=De),O.toneMapping=we}function Dn(u,P,B){const N=P.isScene===!0?P.overrideMaterial:null;for(let y=0,fe=u.length;y<fe;y++){const pe=u[y],{object:ce,geometry:me,group:Ee}=pe;let we=pe.material;we.allowOverride===!0&&N!==null&&(we=N),ce.layers.test(B.layers)&&yi(ce,P,B,me,we,Ee)}}function yi(u,P,B,N,y,fe){u.onBeforeRender(O,P,B,N,y,fe),u.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,u.matrixWorld),u.normalMatrix.getNormalMatrix(u.modelViewMatrix),y.onBeforeRender(O,P,B,N,u,fe),y.transparent===!0&&y.side===Bt&&y.forceSinglePass===!1?(y.side=Tt,y.needsUpdate=!0,O.renderBufferDirect(B,P,N,y,u,fe),y.side=hn,y.needsUpdate=!0,O.renderBufferDirect(B,P,N,y,u,fe),y.side=Bt):O.renderBufferDirect(B,P,N,y,u,fe),u.onAfterRender(O,P,B,N,y,fe)}function In(u,P,B){P.isScene!==!0&&(P=ht);const N=F.get(u),y=M.state.lights,fe=M.state.shadowsArray,pe=y.state.version,ce=ie.getParameters(u,y.state,fe,P,B,M.state.lightProbeGridArray),me=ie.getProgramCacheKey(ce);let Ee=N.programs;N.environment=u.isMeshStandardMaterial||u.isMeshLambertMaterial||u.isMeshPhongMaterial?P.environment:null,N.fog=P.fog;const we=u.isMeshStandardMaterial||u.isMeshLambertMaterial&&!u.envMap||u.isMeshPhongMaterial&&!u.envMap;N.envMap=J.get(u.envMap||N.environment,we),N.envMapRotation=N.environment!==null&&u.envMap===null?P.environmentRotation:u.envMapRotation,Ee===void 0&&(u.addEventListener("dispose",Ut),Ee=new Map,N.programs=Ee);let De=Ee.get(me);if(De!==void 0){if(N.currentProgram===De&&N.lightsStateVersion===pe)return Fi(u,ce),De}else ce.uniforms=ie.getUniforms(u),G!==null&&u.isNodeMaterial&&G.build(u,B,ce),u.onBeforeCompile(ce,O),De=ie.acquireProgram(ce,me),Ee.set(me,De),N.uniforms=ce.uniforms;const Me=N.uniforms;return(!u.isShaderMaterial&&!u.isRawShaderMaterial||u.clipping===!0)&&(Me.clippingPlanes=Te.uniform),Fi(u,ce),N.needsLights=no(u),N.lightsStateVersion=pe,N.needsLights&&(Me.ambientLightColor.value=y.state.ambient,Me.lightProbe.value=y.state.probe,Me.directionalLights.value=y.state.directional,Me.directionalLightShadows.value=y.state.directionalShadow,Me.spotLights.value=y.state.spot,Me.spotLightShadows.value=y.state.spotShadow,Me.rectAreaLights.value=y.state.rectArea,Me.ltc_1.value=y.state.rectAreaLTC1,Me.ltc_2.value=y.state.rectAreaLTC2,Me.pointLights.value=y.state.point,Me.pointLightShadows.value=y.state.pointShadow,Me.hemisphereLights.value=y.state.hemi,Me.directionalShadowMatrix.value=y.state.directionalShadowMatrix,Me.spotLightMatrix.value=y.state.spotLightMatrix,Me.spotLightMap.value=y.state.spotLightMap,Me.pointShadowMatrix.value=y.state.pointShadowMatrix),N.lightProbeGrid=M.state.lightProbeGridArray.length>0,N.currentProgram=De,N.uniformsList=null,De}function Oi(u){if(u.uniformsList===null){const P=u.currentProgram.getUniforms();u.uniformsList=Hn.seqWithValue(P.seq,u.uniforms)}return u.uniformsList}function Fi(u,P){const B=F.get(u);B.outputColorSpace=P.outputColorSpace,B.batching=P.batching,B.batchingColor=P.batchingColor,B.instancing=P.instancing,B.instancingColor=P.instancingColor,B.instancingMorph=P.instancingMorph,B.skinning=P.skinning,B.morphTargets=P.morphTargets,B.morphNormals=P.morphNormals,B.morphColors=P.morphColors,B.morphTargetsCount=P.morphTargetsCount,B.numClippingPlanes=P.numClippingPlanes,B.numIntersection=P.numClipIntersection,B.vertexAlphas=P.vertexAlphas,B.vertexTangents=P.vertexTangents,B.toneMapping=P.toneMapping}function Ja(u,P){if(u.length===0)return null;if(u.length===1)return u[0].texture!==null?u[0]:null;E.setFromMatrixPosition(P.matrixWorld);for(let B=0,N=u.length;B<N;B++){const y=u[B];if(y.texture!==null&&y.boundingBox.containsPoint(E))return y}return null}function eo(u,P,B,N,y){P.isScene!==!0&&(P=ht),H.resetTextureUnits();const fe=P.fog,pe=N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial?P.environment:null,ce=$===null?O.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Je.workingColorSpace,me=N.isMeshStandardMaterial||N.isMeshLambertMaterial&&!N.envMap||N.isMeshPhongMaterial&&!N.envMap,Ee=J.get(N.envMap||pe,me),we=N.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,De=!!B.attributes.tangent&&(!!N.normalMap||N.anisotropy>0),Me=!!B.morphAttributes.position,ze=!!B.morphAttributes.normal,rt=!!B.morphAttributes.color;let nt=Gt;N.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(nt=O.toneMapping);const Ke=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,_t=Ke!==void 0?Ke.length:0,de=F.get(N),Mt=M.state.lights;if(Ge===!0&&(Fe===!0||u!==ge)){const $e=u===ge&&N.id===le;Te.setState(N,u,$e)}let Be=!1;N.version===de.__version?(de.needsLights&&de.lightsStateVersion!==Mt.state.version||de.outputColorSpace!==ce||y.isBatchedMesh&&de.batching===!1||!y.isBatchedMesh&&de.batching===!0||y.isBatchedMesh&&de.batchingColor===!0&&y.colorTexture===null||y.isBatchedMesh&&de.batchingColor===!1&&y.colorTexture!==null||y.isInstancedMesh&&de.instancing===!1||!y.isInstancedMesh&&de.instancing===!0||y.isSkinnedMesh&&de.skinning===!1||!y.isSkinnedMesh&&de.skinning===!0||y.isInstancedMesh&&de.instancingColor===!0&&y.instanceColor===null||y.isInstancedMesh&&de.instancingColor===!1&&y.instanceColor!==null||y.isInstancedMesh&&de.instancingMorph===!0&&y.morphTexture===null||y.isInstancedMesh&&de.instancingMorph===!1&&y.morphTexture!==null||de.envMap!==Ee||N.fog===!0&&de.fog!==fe||de.numClippingPlanes!==void 0&&(de.numClippingPlanes!==Te.numPlanes||de.numIntersection!==Te.numIntersection)||de.vertexAlphas!==we||de.vertexTangents!==De||de.morphTargets!==Me||de.morphNormals!==ze||de.morphColors!==rt||de.toneMapping!==nt||de.morphTargetsCount!==_t||!!de.lightProbeGrid!=M.state.lightProbeGridArray.length>0)&&(Be=!0):(Be=!0,de.__version=N.version);let At=de.currentProgram;Be===!0&&(At=In(N,P,y),G&&N.isNodeMaterial&&G.onUpdateProgram(N,At,de));let Dt=!1,Kt=!1,cn=!1;const qe=At.getUniforms(),at=de.uniforms;if(s.useProgram(At.program)&&(Dt=!0,Kt=!0,cn=!0),N.id!==le&&(le=N.id,Kt=!0),de.needsLights){const $e=Ja(M.state.lightProbeGridArray,y);de.lightProbeGrid!==$e&&(de.lightProbeGrid=$e,Kt=!0)}if(Dt||ge!==u){s.buffers.depth.getReversed()&&u.reversedDepth!==!0&&(u._reversedDepth=!0,u.updateProjectionMatrix()),qe.setValue(b,"projectionMatrix",u.projectionMatrix),qe.setValue(b,"viewMatrix",u.matrixWorldInverse);const Yt=qe.map.cameraPosition;Yt!==void 0&&Yt.setValue(b,ft.setFromMatrixPosition(u.matrixWorld)),S.logarithmicDepthBuffer&&qe.setValue(b,"logDepthBufFC",2/(Math.log(u.far+1)/Math.LN2)),(N.isMeshPhongMaterial||N.isMeshToonMaterial||N.isMeshLambertMaterial||N.isMeshBasicMaterial||N.isMeshStandardMaterial||N.isShaderMaterial)&&qe.setValue(b,"isOrthographic",u.isOrthographicCamera===!0),ge!==u&&(ge=u,Kt=!0,cn=!0)}if(de.needsLights&&(Mt.state.directionalShadowMap.length>0&&qe.setValue(b,"directionalShadowMap",Mt.state.directionalShadowMap,H),Mt.state.spotShadowMap.length>0&&qe.setValue(b,"spotShadowMap",Mt.state.spotShadowMap,H),Mt.state.pointShadowMap.length>0&&qe.setValue(b,"pointShadowMap",Mt.state.pointShadowMap,H)),y.isSkinnedMesh){qe.setOptional(b,y,"bindMatrix"),qe.setOptional(b,y,"bindMatrixInverse");const $e=y.skeleton;$e&&($e.boneTexture===null&&$e.computeBoneTexture(),qe.setValue(b,"boneTexture",$e.boneTexture,H))}y.isBatchedMesh&&(qe.setOptional(b,y,"batchingTexture"),qe.setValue(b,"batchingTexture",y._matricesTexture,H),qe.setOptional(b,y,"batchingIdTexture"),qe.setValue(b,"batchingIdTexture",y._indirectTexture,H),qe.setOptional(b,y,"batchingColorTexture"),y._colorsTexture!==null&&qe.setValue(b,"batchingColorTexture",y._colorsTexture,H));const qt=B.morphAttributes;if((qt.position!==void 0||qt.normal!==void 0||qt.color!==void 0)&&A.update(y,B,At),(Kt||de.receiveShadow!==y.receiveShadow)&&(de.receiveShadow=y.receiveShadow,qe.setValue(b,"receiveShadow",y.receiveShadow)),(N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial)&&N.envMap===null&&P.environment!==null&&(at.envMapIntensity.value=P.environmentIntensity),at.dfgLUT!==void 0&&(at.dfgLUT.value=Vd()),Kt){if(qe.setValue(b,"toneMappingExposure",O.toneMappingExposure),de.needsLights&&to(at,cn),fe&&N.fog===!0&&Se.refreshFogUniforms(at,fe),Se.refreshMaterialUniforms(at,N,Q,te,M.state.transmissionRenderTarget[u.id]),de.needsLights&&de.lightProbeGrid){const $e=de.lightProbeGrid;at.probesSH.value=$e.texture,at.probesMin.value.copy($e.boundingBox.min),at.probesMax.value.copy($e.boundingBox.max),at.probesResolution.value.copy($e.resolution)}Hn.upload(b,Oi(de),at,H)}if(N.isShaderMaterial&&N.uniformsNeedUpdate===!0&&(Hn.upload(b,Oi(de),at,H),N.uniformsNeedUpdate=!1),N.isSpriteMaterial&&qe.setValue(b,"center",y.center),qe.setValue(b,"modelViewMatrix",y.modelViewMatrix),qe.setValue(b,"normalMatrix",y.normalMatrix),qe.setValue(b,"modelMatrix",y.matrixWorld),N.uniformsGroups!==void 0){const $e=N.uniformsGroups;for(let Yt=0,ln=$e.length;Yt<ln;Yt++){const Bi=$e[Yt];Y.update(Bi,At),Y.bind(Bi,At)}}return At}function to(u,P){u.ambientLightColor.needsUpdate=P,u.lightProbe.needsUpdate=P,u.directionalLights.needsUpdate=P,u.directionalLightShadows.needsUpdate=P,u.pointLights.needsUpdate=P,u.pointLightShadows.needsUpdate=P,u.spotLights.needsUpdate=P,u.spotLightShadows.needsUpdate=P,u.rectAreaLights.needsUpdate=P,u.hemisphereLights.needsUpdate=P}function no(u){return u.isMeshLambertMaterial||u.isMeshToonMaterial||u.isMeshPhongMaterial||u.isMeshStandardMaterial||u.isShadowMaterial||u.isShaderMaterial&&u.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(u,P,B){const N=F.get(u);N.__autoAllocateDepthBuffer=u.resolveDepthBuffer===!1,N.__autoAllocateDepthBuffer===!1&&(N.__useRenderToTexture=!1),F.get(u.texture).__webglTexture=P,F.get(u.depthTexture).__webglTexture=N.__autoAllocateDepthBuffer?void 0:B,N.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(u,P){const B=F.get(u);B.__webglFramebuffer=P,B.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(u,P=0,B=0){$=u,K=P,k=B;let N=null,y=!1,fe=!1;if(u){const ce=F.get(u);if(ce.__useDefaultFramebuffer!==void 0){s.bindFramebuffer(b.FRAMEBUFFER,ce.__webglFramebuffer),ve.copy(u.viewport),xe.copy(u.scissor),Ye=u.scissorTest,s.viewport(ve),s.scissor(xe),s.setScissorTest(Ye),le=-1;return}else if(ce.__webglFramebuffer===void 0)H.setupRenderTarget(u);else if(ce.__hasExternalTextures)H.rebindTextures(u,F.get(u.texture).__webglTexture,F.get(u.depthTexture).__webglTexture);else if(u.depthBuffer){const we=u.depthTexture;if(ce.__boundDepthTexture!==we){if(we!==null&&F.has(we)&&(u.width!==we.image.width||u.height!==we.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");H.setupDepthRenderbuffer(u)}}const me=u.texture;(me.isData3DTexture||me.isDataArrayTexture||me.isCompressedArrayTexture)&&(fe=!0);const Ee=F.get(u).__webglFramebuffer;u.isWebGLCubeRenderTarget?(Array.isArray(Ee[P])?N=Ee[P][B]:N=Ee[P],y=!0):u.samples>0&&H.useMultisampledRTT(u)===!1?N=F.get(u).__webglMultisampledFramebuffer:Array.isArray(Ee)?N=Ee[B]:N=Ee,ve.copy(u.viewport),xe.copy(u.scissor),Ye=u.scissorTest}else ve.copy(Ae).multiplyScalar(Q).floor(),xe.copy(it).multiplyScalar(Q).floor(),Ye=ye;if(B!==0&&(N=j),s.bindFramebuffer(b.FRAMEBUFFER,N)&&s.drawBuffers(u,N),s.viewport(ve),s.scissor(xe),s.setScissorTest(Ye),y){const ce=F.get(u.texture);b.framebufferTexture2D(b.FRAMEBUFFER,b.COLOR_ATTACHMENT0,b.TEXTURE_CUBE_MAP_POSITIVE_X+P,ce.__webglTexture,B)}else if(fe){const ce=P;for(let me=0;me<u.textures.length;me++){const Ee=F.get(u.textures[me]);b.framebufferTextureLayer(b.FRAMEBUFFER,b.COLOR_ATTACHMENT0+me,Ee.__webglTexture,B,ce)}}else if(u!==null&&B!==0){const ce=F.get(u.texture);b.framebufferTexture2D(b.FRAMEBUFFER,b.COLOR_ATTACHMENT0,b.TEXTURE_2D,ce.__webglTexture,B)}le=-1},this.readRenderTargetPixels=function(u,P,B,N,y,fe,pe,ce=0){if(!(u&&u.isWebGLRenderTarget)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let me=F.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&pe!==void 0&&(me=me[pe]),me){s.bindFramebuffer(b.FRAMEBUFFER,me);try{const Ee=u.textures[ce],we=Ee.format,De=Ee.type;if(u.textures.length>1&&b.readBuffer(b.COLOR_ATTACHMENT0+ce),!S.textureFormatReadable(we)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!S.textureTypeReadable(De)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=u.width-N&&B>=0&&B<=u.height-y&&b.readPixels(P,B,N,y,ae.convert(we),ae.convert(De),fe)}finally{const Ee=$!==null?F.get($).__webglFramebuffer:null;s.bindFramebuffer(b.FRAMEBUFFER,Ee)}}},this.readRenderTargetPixelsAsync=async function(u,P,B,N,y,fe,pe,ce=0){if(!(u&&u.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let me=F.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&pe!==void 0&&(me=me[pe]),me)if(P>=0&&P<=u.width-N&&B>=0&&B<=u.height-y){s.bindFramebuffer(b.FRAMEBUFFER,me);const Ee=u.textures[ce],we=Ee.format,De=Ee.type;if(u.textures.length>1&&b.readBuffer(b.COLOR_ATTACHMENT0+ce),!S.textureFormatReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!S.textureTypeReadable(De))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Me=b.createBuffer();b.bindBuffer(b.PIXEL_PACK_BUFFER,Me),b.bufferData(b.PIXEL_PACK_BUFFER,fe.byteLength,b.STREAM_READ),b.readPixels(P,B,N,y,ae.convert(we),ae.convert(De),0);const ze=$!==null?F.get($).__webglFramebuffer:null;s.bindFramebuffer(b.FRAMEBUFFER,ze);const rt=b.fenceSync(b.SYNC_GPU_COMMANDS_COMPLETE,0);return b.flush(),await ao(b,rt,4),b.bindBuffer(b.PIXEL_PACK_BUFFER,Me),b.getBufferSubData(b.PIXEL_PACK_BUFFER,0,fe),b.deleteBuffer(Me),b.deleteSync(rt),fe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(u,P=null,B=0){const N=Math.pow(2,-B),y=Math.floor(u.image.width*N),fe=Math.floor(u.image.height*N),pe=P!==null?P.x:0,ce=P!==null?P.y:0;H.setTexture2D(u,0),b.copyTexSubImage2D(b.TEXTURE_2D,B,0,0,pe,ce,y,fe),s.unbindTexture()},this.copyTextureToTexture=function(u,P,B=null,N=null,y=0,fe=0){let pe,ce,me,Ee,we,De,Me,ze,rt;const nt=u.isCompressedTexture?u.mipmaps[fe]:u.image;if(B!==null)pe=B.max.x-B.min.x,ce=B.max.y-B.min.y,me=B.isBox3?B.max.z-B.min.z:1,Ee=B.min.x,we=B.min.y,De=B.isBox3?B.min.z:0;else{const at=Math.pow(2,-y);pe=Math.floor(nt.width*at),ce=Math.floor(nt.height*at),u.isDataArrayTexture?me=nt.depth:u.isData3DTexture?me=Math.floor(nt.depth*at):me=1,Ee=0,we=0,De=0}N!==null?(Me=N.x,ze=N.y,rt=N.z):(Me=0,ze=0,rt=0);const Ke=ae.convert(P.format),_t=ae.convert(P.type);let de;P.isData3DTexture?(H.setTexture3D(P,0),de=b.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(H.setTexture2DArray(P,0),de=b.TEXTURE_2D_ARRAY):(H.setTexture2D(P,0),de=b.TEXTURE_2D),s.activeTexture(b.TEXTURE0),s.pixelStorei(b.UNPACK_FLIP_Y_WEBGL,P.flipY),s.pixelStorei(b.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),s.pixelStorei(b.UNPACK_ALIGNMENT,P.unpackAlignment);const Mt=s.getParameter(b.UNPACK_ROW_LENGTH),Be=s.getParameter(b.UNPACK_IMAGE_HEIGHT),At=s.getParameter(b.UNPACK_SKIP_PIXELS),Dt=s.getParameter(b.UNPACK_SKIP_ROWS),Kt=s.getParameter(b.UNPACK_SKIP_IMAGES);s.pixelStorei(b.UNPACK_ROW_LENGTH,nt.width),s.pixelStorei(b.UNPACK_IMAGE_HEIGHT,nt.height),s.pixelStorei(b.UNPACK_SKIP_PIXELS,Ee),s.pixelStorei(b.UNPACK_SKIP_ROWS,we),s.pixelStorei(b.UNPACK_SKIP_IMAGES,De);const cn=u.isDataArrayTexture||u.isData3DTexture,qe=P.isDataArrayTexture||P.isData3DTexture;if(u.isDepthTexture){const at=F.get(u),qt=F.get(P),$e=F.get(at.__renderTarget),Yt=F.get(qt.__renderTarget);s.bindFramebuffer(b.READ_FRAMEBUFFER,$e.__webglFramebuffer),s.bindFramebuffer(b.DRAW_FRAMEBUFFER,Yt.__webglFramebuffer);for(let ln=0;ln<me;ln++)cn&&(b.framebufferTextureLayer(b.READ_FRAMEBUFFER,b.COLOR_ATTACHMENT0,F.get(u).__webglTexture,y,De+ln),b.framebufferTextureLayer(b.DRAW_FRAMEBUFFER,b.COLOR_ATTACHMENT0,F.get(P).__webglTexture,fe,rt+ln)),b.blitFramebuffer(Ee,we,pe,ce,Me,ze,pe,ce,b.DEPTH_BUFFER_BIT,b.NEAREST);s.bindFramebuffer(b.READ_FRAMEBUFFER,null),s.bindFramebuffer(b.DRAW_FRAMEBUFFER,null)}else if(y!==0||u.isRenderTargetTexture||F.has(u)){const at=F.get(u),qt=F.get(P);s.bindFramebuffer(b.READ_FRAMEBUFFER,Z),s.bindFramebuffer(b.DRAW_FRAMEBUFFER,W);for(let $e=0;$e<me;$e++)cn?b.framebufferTextureLayer(b.READ_FRAMEBUFFER,b.COLOR_ATTACHMENT0,at.__webglTexture,y,De+$e):b.framebufferTexture2D(b.READ_FRAMEBUFFER,b.COLOR_ATTACHMENT0,b.TEXTURE_2D,at.__webglTexture,y),qe?b.framebufferTextureLayer(b.DRAW_FRAMEBUFFER,b.COLOR_ATTACHMENT0,qt.__webglTexture,fe,rt+$e):b.framebufferTexture2D(b.DRAW_FRAMEBUFFER,b.COLOR_ATTACHMENT0,b.TEXTURE_2D,qt.__webglTexture,fe),y!==0?b.blitFramebuffer(Ee,we,pe,ce,Me,ze,pe,ce,b.COLOR_BUFFER_BIT,b.NEAREST):qe?b.copyTexSubImage3D(de,fe,Me,ze,rt+$e,Ee,we,pe,ce):b.copyTexSubImage2D(de,fe,Me,ze,Ee,we,pe,ce);s.bindFramebuffer(b.READ_FRAMEBUFFER,null),s.bindFramebuffer(b.DRAW_FRAMEBUFFER,null)}else qe?u.isDataTexture||u.isData3DTexture?b.texSubImage3D(de,fe,Me,ze,rt,pe,ce,me,Ke,_t,nt.data):P.isCompressedArrayTexture?b.compressedTexSubImage3D(de,fe,Me,ze,rt,pe,ce,me,Ke,nt.data):b.texSubImage3D(de,fe,Me,ze,rt,pe,ce,me,Ke,_t,nt):u.isDataTexture?b.texSubImage2D(b.TEXTURE_2D,fe,Me,ze,pe,ce,Ke,_t,nt.data):u.isCompressedTexture?b.compressedTexSubImage2D(b.TEXTURE_2D,fe,Me,ze,nt.width,nt.height,Ke,nt.data):b.texSubImage2D(b.TEXTURE_2D,fe,Me,ze,pe,ce,Ke,_t,nt);s.pixelStorei(b.UNPACK_ROW_LENGTH,Mt),s.pixelStorei(b.UNPACK_IMAGE_HEIGHT,Be),s.pixelStorei(b.UNPACK_SKIP_PIXELS,At),s.pixelStorei(b.UNPACK_SKIP_ROWS,Dt),s.pixelStorei(b.UNPACK_SKIP_IMAGES,Kt),fe===0&&P.generateMipmaps&&b.generateMipmap(de),s.unbindTexture()},this.initRenderTarget=function(u){F.get(u).__webglFramebuffer===void 0&&H.setupRenderTarget(u)},this.initTexture=function(u){u.isCubeTexture?H.setTextureCube(u,0):u.isData3DTexture?H.setTexture3D(u,0):u.isDataArrayTexture||u.isCompressedArrayTexture?H.setTexture2DArray(u,0):H.setTexture2D(u,0),s.unbindTexture()},this.resetState=function(){K=0,k=0,$=null,s.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(n),t.unpackColorSpace=Je._getUnpackColorSpace()}}function Jr(e,n){if(n===vs)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),e;if(n===gi||n===Ca){let t=e.getIndex();if(t===null){const o=[],c=e.getAttribute("position");if(c!==void 0){for(let f=0;f<c.count;f++)o.push(f);e.setIndex(o),t=e.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),e}const i=t.count-2,r=[];if(n===gi)for(let o=1;o<=i;o++)r.push(t.getX(0)),r.push(t.getX(o)),r.push(t.getX(o+1));else for(let o=0;o<i;o++)o%2===0?(r.push(t.getX(o)),r.push(t.getX(o+1)),r.push(t.getX(o+2))):(r.push(t.getX(o+2)),r.push(t.getX(o+1)),r.push(t.getX(o)));r.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const a=e.clone();return a.setIndex(r),a.clearGroups(),a}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",n),e}function Wa(e){const n=new Map,t=new Map,i=e.clone();return za(e,i,function(r,a){n.set(a,r),t.set(r,a)}),i.traverse(function(r){if(!r.isSkinnedMesh)return;const a=r,o=n.get(r),c=o.skeleton.bones;a.skeleton=o.skeleton.clone(),a.bindMatrix.copy(o.bindMatrix),a.skeleton.bones=c.map(function(f){return t.get(f)}),a.bind(a.skeleton,a.bindMatrix)}),i}function za(e,n,t){t(e,n);for(let i=0;i<e.children.length;i++)za(e.children[i],n.children[i],t)}class kd extends Ss{constructor(n){super(n),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new qd(t)}),this.register(function(t){return new Yd(t)}),this.register(function(t){return new ip(t)}),this.register(function(t){return new rp(t)}),this.register(function(t){return new ap(t)}),this.register(function(t){return new $d(t)}),this.register(function(t){return new jd(t)}),this.register(function(t){return new Qd(t)}),this.register(function(t){return new Jd(t)}),this.register(function(t){return new Kd(t)}),this.register(function(t){return new ep(t)}),this.register(function(t){return new Zd(t)}),this.register(function(t){return new np(t)}),this.register(function(t){return new tp(t)}),this.register(function(t){return new zd(t)}),this.register(function(t){return new ea(t,Ie.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new ea(t,Ie.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new op(t)})}load(n,t,i,r){const a=this;let o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){const h=Cn.extractUrlBase(n);o=Cn.resolveURL(h,this.path)}else o=Cn.extractUrlBase(n);this.manager.itemStart(n);const c=function(h){r?r(h):console.error(h),a.manager.itemError(n),a.manager.itemEnd(n)},f=new Pa(this.manager);f.setPath(this.path),f.setResponseType("arraybuffer"),f.setRequestHeader(this.requestHeader),f.setWithCredentials(this.withCredentials),f.load(n,function(h){try{a.parse(h,o,function(g){t(g),a.manager.itemEnd(n)},c)}catch(g){c(g)}},i,c)}setDRACOLoader(n){return this.dracoLoader=n,this}setKTX2Loader(n){return this.ktx2Loader=n,this}setMeshoptDecoder(n){return this.meshoptDecoder=n,this}register(n){return this.pluginCallbacks.indexOf(n)===-1&&this.pluginCallbacks.push(n),this}unregister(n){return this.pluginCallbacks.indexOf(n)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(n),1),this}parse(n,t,i,r){let a;const o={},c={},f=new TextDecoder;if(typeof n=="string")a=JSON.parse(n);else if(n instanceof ArrayBuffer)if(f.decode(new Uint8Array(n,0,4))===Xa){try{o[Ie.KHR_BINARY_GLTF]=new sp(n)}catch(_){r&&r(_);return}a=JSON.parse(o[Ie.KHR_BINARY_GLTF].content)}else a=JSON.parse(f.decode(n));else a=n;if(a.asset===void 0||a.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const h=new Ep(a,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});h.fileLoader.setRequestHeader(this.requestHeader);for(let g=0;g<this.pluginCallbacks.length;g++){const _=this.pluginCallbacks[g](h);_.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),c[_.name]=_,o[_.name]=!0}if(a.extensionsUsed)for(let g=0;g<a.extensionsUsed.length;++g){const _=a.extensionsUsed[g],p=a.extensionsRequired||[];switch(_){case Ie.KHR_MATERIALS_UNLIT:o[_]=new Xd;break;case Ie.KHR_DRACO_MESH_COMPRESSION:o[_]=new cp(a,this.dracoLoader);break;case Ie.KHR_TEXTURE_TRANSFORM:o[_]=new lp;break;case Ie.KHR_MESH_QUANTIZATION:o[_]=new fp;break;default:p.indexOf(_)>=0&&c[_]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+_+'".')}}h.setExtensions(o),h.setPlugins(c),h.parse(i,r)}parseAsync(n,t){const i=this;return new Promise(function(r,a){i.parse(n,t,r,a)})}}function Wd(){let e={};return{get:function(n){return e[n]},add:function(n,t){e[n]=t},remove:function(n){delete e[n]},removeAll:function(){e={}}}}function ot(e,n,t){const i=e.json.materials[n];return i.extensions&&i.extensions[t]?i.extensions[t]:null}const Ie={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class zd{constructor(n){this.parser=n,this.name=Ie.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const n=this.parser,t=this.parser.json.nodes||[];for(let i=0,r=t.length;i<r;i++){const a=t[i];a.extensions&&a.extensions[this.name]&&a.extensions[this.name].light!==void 0&&n._addNodeRef(this.cache,a.extensions[this.name].light)}}_loadLight(n){const t=this.parser,i="light:"+n;let r=t.cache.get(i);if(r)return r;const a=t.json,f=((a.extensions&&a.extensions[this.name]||{}).lights||[])[n];let h;const g=new He(16777215);f.color!==void 0&&g.setRGB(f.color[0],f.color[1],f.color[2],Pt);const _=f.range!==void 0?f.range:0;switch(f.type){case"directional":h=new Ms(g),h.target.position.set(0,0,-1),h.add(h.target);break;case"point":h=new xs(g),h.distance=_;break;case"spot":h=new Es(g),h.distance=_,f.spot=f.spot||{},f.spot.innerConeAngle=f.spot.innerConeAngle!==void 0?f.spot.innerConeAngle:0,f.spot.outerConeAngle=f.spot.outerConeAngle!==void 0?f.spot.outerConeAngle:Math.PI/4,h.angle=f.spot.outerConeAngle,h.penumbra=1-f.spot.innerConeAngle/f.spot.outerConeAngle,h.target.position.set(0,0,-1),h.add(h.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+f.type)}return h.position.set(0,0,0),yt(h,f),f.intensity!==void 0&&(h.intensity=f.intensity),h.name=t.createUniqueName(f.name||"light_"+n),r=Promise.resolve(h),t.cache.add(i,r),r}getDependency(n,t){if(n==="light")return this._loadLight(t)}createNodeAttachment(n){const t=this,i=this.parser,a=i.json.nodes[n],c=(a.extensions&&a.extensions[this.name]||{}).light;return c===void 0?null:this._loadLight(c).then(function(f){return i._getNodeRef(t.cache,c,f)})}}class Xd{constructor(){this.name=Ie.KHR_MATERIALS_UNLIT}getMaterialType(){return dn}extendParams(n,t,i){const r=[];n.color=new He(1,1,1),n.opacity=1;const a=t.pbrMetallicRoughness;if(a){if(Array.isArray(a.baseColorFactor)){const o=a.baseColorFactor;n.color.setRGB(o[0],o[1],o[2],Pt),n.opacity=o[3]}a.baseColorTexture!==void 0&&r.push(i.assignTexture(n,"map",a.baseColorTexture,on))}return Promise.all(r)}}class Kd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}}class qd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_CLEARCOAT}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){const a=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new vt(a,a)}return Promise.all(r)}}class Yd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_DISPERSION}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}}class Zd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_IRIDESCENCE}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(r)}}class $d{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_SHEEN}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];if(t.sheenColor=new He(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){const a=i.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],Pt)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,on)),i.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(r)}}class jd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_TRANSMISSION}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(r)}}class Qd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_VOLUME}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;const a=i.attenuationColor||[1,1,1];return t.attenuationColor=new He().setRGB(a[0],a[1],a[2],Pt),Promise.all(r)}}class Jd{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_IOR}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}}class ep{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_SPECULAR}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));const a=i.specularColorFactor||[1,1,1];return t.specularColor=new He().setRGB(a[0],a[1],a[2],Pt),i.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,on)),Promise.all(r)}}class tp{constructor(n){this.parser=n,this.name=Ie.EXT_MATERIALS_BUMP}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(r)}}class np{constructor(n){this.parser=n,this.name=Ie.KHR_MATERIALS_ANISOTROPY}getMaterialType(n){return ot(this.parser,n,this.name)!==null?Lt:null}extendMaterialParams(n,t){const i=ot(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(r)}}class ip{constructor(n){this.parser=n,this.name=Ie.KHR_TEXTURE_BASISU}loadTexture(n){const t=this.parser,i=t.json,r=i.textures[n];if(!r.extensions||!r.extensions[this.name])return null;const a=r.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(n,a.source,o)}}class rp{constructor(n){this.parser=n,this.name=Ie.EXT_TEXTURE_WEBP}loadTexture(n){const t=this.name,i=this.parser,r=i.json,a=r.textures[n];if(!a.extensions||!a.extensions[t])return null;const o=a.extensions[t],c=r.images[o.source];let f=i.textureLoader;if(c.uri){const h=i.options.manager.getHandler(c.uri);h!==null&&(f=h)}return i.loadTextureImage(n,o.source,f)}}class ap{constructor(n){this.parser=n,this.name=Ie.EXT_TEXTURE_AVIF}loadTexture(n){const t=this.name,i=this.parser,r=i.json,a=r.textures[n];if(!a.extensions||!a.extensions[t])return null;const o=a.extensions[t],c=r.images[o.source];let f=i.textureLoader;if(c.uri){const h=i.options.manager.getHandler(c.uri);h!==null&&(f=h)}return i.loadTextureImage(n,o.source,f)}}class ea{constructor(n,t){this.name=t,this.parser=n}loadBufferView(n){const t=this.parser.json,i=t.bufferViews[n];if(i.extensions&&i.extensions[this.name]){const r=i.extensions[this.name],a=this.parser.getDependency("buffer",r.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return a.then(function(c){const f=r.byteOffset||0,h=r.byteLength||0,g=r.count,_=r.byteStride,p=new Uint8Array(c,f,h);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(g,_,p,r.mode,r.filter).then(function(v){return v.buffer}):o.ready.then(function(){const v=new ArrayBuffer(g*_);return o.decodeGltfBuffer(new Uint8Array(v),g,_,p,r.mode,r.filter),v})})}else return null}}class op{constructor(n){this.name=Ie.EXT_MESH_GPU_INSTANCING,this.parser=n}createNodeMesh(n){const t=this.parser.json,i=t.nodes[n];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;const r=t.meshes[i.mesh];for(const h of r.primitives)if(h.mode!==bt.TRIANGLES&&h.mode!==bt.TRIANGLE_STRIP&&h.mode!==bt.TRIANGLE_FAN&&h.mode!==void 0)return null;const o=i.extensions[this.name].attributes,c=[],f={};for(const h in o)c.push(this.parser.getDependency("accessor",o[h]).then(g=>(f[h]=g,f[h])));return c.length<1?null:(c.push(this.parser.createNodeMesh(n)),Promise.all(c).then(h=>{const g=h.pop(),_=g.isGroup?g.children:[g],p=h[0].count,v=[];for(const T of _){const w=new Vt,d=new Ce,l=new La,R=new Ce(1,1,1),C=new Ts(T.geometry,T.material,p);for(let E=0;E<p;E++)f.TRANSLATION&&d.fromBufferAttribute(f.TRANSLATION,E),f.ROTATION&&l.fromBufferAttribute(f.ROTATION,E),f.SCALE&&R.fromBufferAttribute(f.SCALE,E),C.setMatrixAt(E,w.compose(d,l,R));for(const E in f)if(E==="_COLOR_0"){const L=f[E];C.instanceColor=new As(L.array,L.itemSize,L.normalized)}else E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"&&T.geometry.setAttribute(E,f[E]);wa.prototype.copy.call(C,T),this.parser.assignFinalMaterial(C),v.push(C)}return g.isGroup?(g.clear(),g.add(...v),g):v[0]}))}}const Xa="glTF",Mn=12,ta={JSON:1313821514,BIN:5130562};class sp{constructor(n){this.name=Ie.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(n,0,Mn),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(n.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Xa)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const r=this.header.length-Mn,a=new DataView(n,Mn);let o=0;for(;o<r;){const c=a.getUint32(o,!0);o+=4;const f=a.getUint32(o,!0);if(o+=4,f===ta.JSON){const h=new Uint8Array(n,Mn+o,c);this.content=i.decode(h)}else if(f===ta.BIN){const h=Mn+o;this.body=n.slice(h,h+c)}o+=c}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class cp{constructor(n,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Ie.KHR_DRACO_MESH_COMPRESSION,this.json=n,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(n,t){const i=this.json,r=this.dracoLoader,a=n.extensions[this.name].bufferView,o=n.extensions[this.name].attributes,c={},f={},h={};for(const g in o){const _=xi[g]||g.toLowerCase();c[_]=o[g]}for(const g in n.attributes){const _=xi[g]||g.toLowerCase();if(o[g]!==void 0){const p=i.accessors[n.attributes[g]],v=pn[p.componentType];h[_]=v.name,f[_]=p.normalized===!0}}return t.getDependency("bufferView",a).then(function(g){return new Promise(function(_,p){r.decodeDracoFile(g,function(v){for(const T in v.attributes){const w=v.attributes[T],d=f[T];d!==void 0&&(w.normalized=d)}_(v)},c,h,Pt,p)})})}}class lp{constructor(){this.name=Ie.KHR_TEXTURE_TRANSFORM}extendTexture(n,t){return(t.texCoord===void 0||t.texCoord===n.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(n=n.clone(),t.texCoord!==void 0&&(n.channel=t.texCoord),t.offset!==void 0&&n.offset.fromArray(t.offset),t.rotation!==void 0&&(n.rotation=t.rotation),t.scale!==void 0&&n.repeat.fromArray(t.scale),n.needsUpdate=!0),n}}class fp{constructor(){this.name=Ie.KHR_MESH_QUANTIZATION}}class Ka extends Gs{constructor(n,t,i,r){super(n,t,i,r)}copySampleValue_(n){const t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,a=n*r*3+r;for(let o=0;o!==r;o++)t[o]=i[a+o];return t}interpolate_(n,t,i,r){const a=this.resultBuffer,o=this.sampleValues,c=this.valueSize,f=c*2,h=c*3,g=r-t,_=(i-t)/g,p=_*_,v=p*_,T=n*h,w=T-h,d=-2*v+3*p,l=v-p,R=1-d,C=l-p+_;for(let E=0;E!==c;E++){const L=o[w+E+c],M=o[w+E+f]*g,D=o[T+E+c],m=o[T+E]*g;a[E]=R*L+C*M+d*D+l*m}return a}}const up=new La;class dp extends Ka{interpolate_(n,t,i,r){const a=super.interpolate_(n,t,i,r);return up.fromArray(a).normalize().toArray(a),a}}const bt={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},pn={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},na={9728:Wt,9729:gt,9984:sa,9985:On,9986:Tn,9987:$t},ia={33071:Vn,33648:oa,10497:kn},ui={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},xi={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Zt={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},pp={CUBICSPLINE:void 0,LINEAR:Na,STEP:Fs},di={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function hp(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new Ua({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:hn})),e.DefaultMaterial}function tn(e,n,t){for(const i in t.extensions)e[i]===void 0&&(n.userData.gltfExtensions=n.userData.gltfExtensions||{},n.userData.gltfExtensions[i]=t.extensions[i])}function yt(e,n){n.extras!==void 0&&(typeof n.extras=="object"?Object.assign(e.userData,n.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+n.extras))}function mp(e,n,t){let i=!1,r=!1,a=!1;for(let h=0,g=n.length;h<g;h++){const _=n[h];if(_.POSITION!==void 0&&(i=!0),_.NORMAL!==void 0&&(r=!0),_.COLOR_0!==void 0&&(a=!0),i&&r&&a)break}if(!i&&!r&&!a)return Promise.resolve(e);const o=[],c=[],f=[];for(let h=0,g=n.length;h<g;h++){const _=n[h];if(i){const p=_.POSITION!==void 0?t.getDependency("accessor",_.POSITION):e.attributes.position;o.push(p)}if(r){const p=_.NORMAL!==void 0?t.getDependency("accessor",_.NORMAL):e.attributes.normal;c.push(p)}if(a){const p=_.COLOR_0!==void 0?t.getDependency("accessor",_.COLOR_0):e.attributes.color;f.push(p)}}return Promise.all([Promise.all(o),Promise.all(c),Promise.all(f)]).then(function(h){const g=h[0],_=h[1],p=h[2];return i&&(e.morphAttributes.position=g),r&&(e.morphAttributes.normal=_),a&&(e.morphAttributes.color=p),e.morphTargetsRelative=!0,e})}function _p(e,n){if(e.updateMorphTargets(),n.weights!==void 0)for(let t=0,i=n.weights.length;t<i;t++)e.morphTargetInfluences[t]=n.weights[t];if(n.extras&&Array.isArray(n.extras.targetNames)){const t=n.extras.targetNames;if(e.morphTargetInfluences.length===t.length){e.morphTargetDictionary={};for(let i=0,r=t.length;i<r;i++)e.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function gp(e){let n;const t=e.extensions&&e.extensions[Ie.KHR_DRACO_MESH_COMPRESSION];if(t?n="draco:"+t.bufferView+":"+t.indices+":"+pi(t.attributes):n=e.indices+":"+pi(e.attributes)+":"+e.mode,e.targets!==void 0)for(let i=0,r=e.targets.length;i<r;i++)n+=":"+pi(e.targets[i]);return n}function pi(e){let n="";const t=Object.keys(e).sort();for(let i=0,r=t.length;i<r;i++)n+=t[i]+":"+e[t[i]]+";";return n}function Mi(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function vp(e){return e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0?"image/jpeg":e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0?"image/webp":e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const Sp=new Vt;class Ep{constructor(n={},t={}){this.json=n,this.extensions={},this.plugins={},this.options=t,this.cache=new Wd,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,r=-1,a=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){const c=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(c)===!0;const f=c.match(/Version\/(\d+)/);r=i&&f?parseInt(f[1],10):-1,a=c.indexOf("Firefox")>-1,o=a?c.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&r<17||a&&o<98?this.textureLoader=new Rs(this.options.manager):this.textureLoader=new bs(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Pa(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(n){this.extensions=n}setPlugins(n){this.plugins=n}parse(n,t){const i=this,r=this.json,a=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(o){const c={scene:o[0][r.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:r.asset,parser:i,userData:{}};return tn(a,c,r),yt(c,r),Promise.all(i._invokeAll(function(f){return f.afterRoot&&f.afterRoot(c)})).then(function(){for(const f of c.scenes)f.updateMatrixWorld();n(c)})}).catch(t)}_markDefs(){const n=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let r=0,a=t.length;r<a;r++){const o=t[r].joints;for(let c=0,f=o.length;c<f;c++)n[o[c]].isBone=!0}for(let r=0,a=n.length;r<a;r++){const o=n[r];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(i[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(n,t){t!==void 0&&(n.refs[t]===void 0&&(n.refs[t]=n.uses[t]=0),n.refs[t]++)}_getNodeRef(n,t,i){if(n.refs[t]<=1)return i;const r=i.clone(),a=(o,c)=>{const f=this.associations.get(o);f!=null&&this.associations.set(c,f);for(const[h,g]of o.children.entries())a(g,c.children[h])};return a(i,r),r.name+="_instance_"+n.uses[t]++,r}_invokeOne(n){const t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){const r=n(t[i]);if(r)return r}return null}_invokeAll(n){const t=Object.values(this.plugins);t.unshift(this);const i=[];for(let r=0;r<t.length;r++){const a=n(t[r]);a&&i.push(a)}return i}getDependency(n,t){const i=n+":"+t;let r=this.cache.get(i);if(!r){switch(n){case"scene":r=this.loadScene(t);break;case"node":r=this._invokeOne(function(a){return a.loadNode&&a.loadNode(t)});break;case"mesh":r=this._invokeOne(function(a){return a.loadMesh&&a.loadMesh(t)});break;case"accessor":r=this.loadAccessor(t);break;case"bufferView":r=this._invokeOne(function(a){return a.loadBufferView&&a.loadBufferView(t)});break;case"buffer":r=this.loadBuffer(t);break;case"material":r=this._invokeOne(function(a){return a.loadMaterial&&a.loadMaterial(t)});break;case"texture":r=this._invokeOne(function(a){return a.loadTexture&&a.loadTexture(t)});break;case"skin":r=this.loadSkin(t);break;case"animation":r=this._invokeOne(function(a){return a.loadAnimation&&a.loadAnimation(t)});break;case"camera":r=this.loadCamera(t);break;default:if(r=this._invokeOne(function(a){return a!=this&&a.getDependency&&a.getDependency(n,t)}),!r)throw new Error("Unknown type: "+n);break}this.cache.add(i,r)}return r}getDependencies(n){let t=this.cache.get(n);if(!t){const i=this,r=this.json[n+(n==="mesh"?"es":"s")]||[];t=Promise.all(r.map(function(a,o){return i.getDependency(n,o)})),this.cache.add(n,t)}return t}loadBuffer(n){const t=this.json.buffers[n],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&n===0)return Promise.resolve(this.extensions[Ie.KHR_BINARY_GLTF].body);const r=this.options;return new Promise(function(a,o){i.load(Cn.resolveURL(t.uri,r.path),a,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(n){const t=this.json.bufferViews[n];return this.getDependency("buffer",t.buffer).then(function(i){const r=t.byteLength||0,a=t.byteOffset||0;return i.slice(a,a+r)})}loadAccessor(n){const t=this,i=this.json,r=this.json.accessors[n];if(r.bufferView===void 0&&r.sparse===void 0){const o=ui[r.type],c=pn[r.componentType],f=r.normalized===!0,h=new c(r.count*o);return Promise.resolve(new an(h,o,f))}const a=[];return r.bufferView!==void 0?a.push(this.getDependency("bufferView",r.bufferView)):a.push(null),r.sparse!==void 0&&(a.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),a.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(a).then(function(o){const c=o[0],f=ui[r.type],h=pn[r.componentType],g=h.BYTES_PER_ELEMENT,_=g*f,p=r.byteOffset||0,v=r.bufferView!==void 0?i.bufferViews[r.bufferView].byteStride:void 0,T=r.normalized===!0;let w,d;if(v&&v!==_){const l=Math.floor(p/v),R="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+l+":"+r.count;let C=t.cache.get(R);C||(w=new h(c,l*v,r.count*v/g),C=new Cs(w,v/g),t.cache.add(R,C)),d=new Bs(C,f,p%v/g,T)}else c===null?w=new h(r.count*f):w=new h(c,p,r.count*f),d=new an(w,f,T);if(r.sparse!==void 0){const l=ui.SCALAR,R=pn[r.sparse.indices.componentType],C=r.sparse.indices.byteOffset||0,E=r.sparse.values.byteOffset||0,L=new R(o[1],C,r.sparse.count*l),M=new h(o[2],E,r.sparse.count*f);c!==null&&(d=new an(d.array.slice(),d.itemSize,d.normalized)),d.normalized=!1;for(let D=0,m=L.length;D<m;D++){const x=L[D];if(d.setX(x,M[D*f]),f>=2&&d.setY(x,M[D*f+1]),f>=3&&d.setZ(x,M[D*f+2]),f>=4&&d.setW(x,M[D*f+3]),f>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}d.normalized=T}return d})}loadTexture(n){const t=this.json,i=this.options,a=t.textures[n].source,o=t.images[a];let c=this.textureLoader;if(o.uri){const f=i.manager.getHandler(o.uri);f!==null&&(c=f)}return this.loadTextureImage(n,a,c)}loadTextureImage(n,t,i){const r=this,a=this.json,o=a.textures[n],c=a.images[t],f=(c.uri||c.bufferView)+":"+o.sampler;if(this.textureCache[f])return this.textureCache[f];const h=this.loadImageSource(t,i).then(function(g){g.flipY=!1,g.name=o.name||c.name||"",g.name===""&&typeof c.uri=="string"&&c.uri.startsWith("data:image/")===!1&&(g.name=c.uri);const p=(a.samplers||{})[o.sampler]||{};return g.magFilter=na[p.magFilter]||gt,g.minFilter=na[p.minFilter]||$t,g.wrapS=ia[p.wrapS]||kn,g.wrapT=ia[p.wrapT]||kn,g.generateMipmaps=!g.isCompressedTexture&&g.minFilter!==Wt&&g.minFilter!==gt,r.associations.set(g,{textures:n}),g}).catch(function(){return null});return this.textureCache[f]=h,h}loadImageSource(n,t){const i=this,r=this.json,a=this.options;if(this.sourceCache[n]!==void 0)return this.sourceCache[n].then(_=>_.clone());const o=r.images[n],c=self.URL||self.webkitURL;let f=o.uri||"",h=!1;if(o.bufferView!==void 0)f=i.getDependency("bufferView",o.bufferView).then(function(_){h=!0;const p=new Blob([_],{type:o.mimeType});return f=c.createObjectURL(p),f});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+n+" is missing URI and bufferView");const g=Promise.resolve(f).then(function(_){return new Promise(function(p,v){let T=p;t.isImageBitmapLoader===!0&&(T=function(w){const d=new zn(w);d.needsUpdate=!0,p(d)}),t.load(Cn.resolveURL(_,a.path),T,void 0,v)})}).then(function(_){return h===!0&&c.revokeObjectURL(f),yt(_,o),_.userData.mimeType=o.mimeType||vp(o.uri),_}).catch(function(_){throw console.error("THREE.GLTFLoader: Couldn't load texture",f),_});return this.sourceCache[n]=g,g}assignTexture(n,t,i,r){const a=this;return this.getDependency("texture",i.index).then(function(o){if(!o)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(o=o.clone(),o.channel=i.texCoord),a.extensions[Ie.KHR_TEXTURE_TRANSFORM]){const c=i.extensions!==void 0?i.extensions[Ie.KHR_TEXTURE_TRANSFORM]:void 0;if(c){const f=a.associations.get(o);o=a.extensions[Ie.KHR_TEXTURE_TRANSFORM].extendTexture(o,c),a.associations.set(o,f)}}return r!==void 0&&(o.colorSpace=r),n[t]=o,o})}assignFinalMaterial(n){const t=n.geometry;let i=n.material;const r=t.attributes.tangent===void 0,a=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(n.isPoints){const c="PointsMaterial:"+i.uuid;let f=this.cache.get(c);f||(f=new Ps,ri.prototype.copy.call(f,i),f.color.copy(i.color),f.map=i.map,f.sizeAttenuation=!1,this.cache.add(c,f)),i=f}else if(n.isLine){const c="LineBasicMaterial:"+i.uuid;let f=this.cache.get(c);f||(f=new Ls,ri.prototype.copy.call(f,i),f.color.copy(i.color),f.map=i.map,this.cache.add(c,f)),i=f}if(r||a||o){let c="ClonedMaterial:"+i.uuid+":";r&&(c+="derivative-tangents:"),a&&(c+="vertex-colors:"),o&&(c+="flat-shading:");let f=this.cache.get(c);f||(f=i.clone(),a&&(f.vertexColors=!0),o&&(f.flatShading=!0),r&&(f.normalScale&&(f.normalScale.y*=-1),f.clearcoatNormalScale&&(f.clearcoatNormalScale.y*=-1)),this.cache.add(c,f),this.associations.set(f,this.associations.get(i))),i=f}n.material=i}getMaterialType(){return Ua}loadMaterial(n){const t=this,i=this.json,r=this.extensions,a=i.materials[n];let o;const c={},f=a.extensions||{},h=[];if(f[Ie.KHR_MATERIALS_UNLIT]){const _=r[Ie.KHR_MATERIALS_UNLIT];o=_.getMaterialType(),h.push(_.extendParams(c,a,t))}else{const _=a.pbrMetallicRoughness||{};if(c.color=new He(1,1,1),c.opacity=1,Array.isArray(_.baseColorFactor)){const p=_.baseColorFactor;c.color.setRGB(p[0],p[1],p[2],Pt),c.opacity=p[3]}_.baseColorTexture!==void 0&&h.push(t.assignTexture(c,"map",_.baseColorTexture,on)),c.metalness=_.metallicFactor!==void 0?_.metallicFactor:1,c.roughness=_.roughnessFactor!==void 0?_.roughnessFactor:1,_.metallicRoughnessTexture!==void 0&&(h.push(t.assignTexture(c,"metalnessMap",_.metallicRoughnessTexture)),h.push(t.assignTexture(c,"roughnessMap",_.metallicRoughnessTexture))),o=this._invokeOne(function(p){return p.getMaterialType&&p.getMaterialType(n)}),h.push(Promise.all(this._invokeAll(function(p){return p.extendMaterialParams&&p.extendMaterialParams(n,c)})))}a.doubleSided===!0&&(c.side=Bt);const g=a.alphaMode||di.OPAQUE;if(g===di.BLEND?(c.transparent=!0,c.depthWrite=!1):(c.transparent=!1,g===di.MASK&&(c.alphaTest=a.alphaCutoff!==void 0?a.alphaCutoff:.5)),a.normalTexture!==void 0&&o!==dn&&(h.push(t.assignTexture(c,"normalMap",a.normalTexture)),c.normalScale=new vt(1,1),a.normalTexture.scale!==void 0)){const _=a.normalTexture.scale;c.normalScale.set(_,_)}if(a.occlusionTexture!==void 0&&o!==dn&&(h.push(t.assignTexture(c,"aoMap",a.occlusionTexture)),a.occlusionTexture.strength!==void 0&&(c.aoMapIntensity=a.occlusionTexture.strength)),a.emissiveFactor!==void 0&&o!==dn){const _=a.emissiveFactor;c.emissive=new He().setRGB(_[0],_[1],_[2],Pt)}return a.emissiveTexture!==void 0&&o!==dn&&h.push(t.assignTexture(c,"emissiveMap",a.emissiveTexture,on)),Promise.all(h).then(function(){const _=new o(c);return a.name&&(_.name=a.name),yt(_,a),t.associations.set(_,{materials:n}),a.extensions&&tn(r,_,a),_})}createUniqueName(n){const t=ws.sanitizeNodeName(n||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(n){const t=this,i=this.extensions,r=this.primitiveCache;function a(c){return i[Ie.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(c,t).then(function(f){return ra(f,c,t)})}const o=[];for(let c=0,f=n.length;c<f;c++){const h=n[c],g=gp(h),_=r[g];if(_)o.push(_.promise);else{let p;h.extensions&&h.extensions[Ie.KHR_DRACO_MESH_COMPRESSION]?p=a(h):p=ra(new Un,h,t),r[g]={primitive:h,promise:p},o.push(p)}}return Promise.all(o)}loadMesh(n){const t=this,i=this.json,r=this.extensions,a=i.meshes[n],o=a.primitives,c=[];for(let f=0,h=o.length;f<h;f++){const g=o[f].material===void 0?hp(this.cache):this.getDependency("material",o[f].material);c.push(g)}return c.push(t.loadGeometries(o)),Promise.all(c).then(function(f){const h=f.slice(0,f.length-1),g=f[f.length-1],_=[];for(let v=0,T=g.length;v<T;v++){const w=g[v],d=o[v];let l;const R=h[v];if(d.mode===bt.TRIANGLES||d.mode===bt.TRIANGLE_STRIP||d.mode===bt.TRIANGLE_FAN||d.mode===void 0)l=a.isSkinnedMesh===!0?new Ci(w,R):new Ct(w,R),l.isSkinnedMesh===!0&&l.normalizeSkinWeights(),d.mode===bt.TRIANGLE_STRIP?l.geometry=Jr(l.geometry,Ca):d.mode===bt.TRIANGLE_FAN&&(l.geometry=Jr(l.geometry,gi));else if(d.mode===bt.LINES)l=new Us(w,R);else if(d.mode===bt.LINE_STRIP)l=new Da(w,R);else if(d.mode===bt.LINE_LOOP)l=new Ds(w,R);else if(d.mode===bt.POINTS)l=new Ia(w,R);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+d.mode);Object.keys(l.geometry.morphAttributes).length>0&&_p(l,a),l.name=t.createUniqueName(a.name||"mesh_"+n),yt(l,a),d.extensions&&tn(r,l,d),t.assignFinalMaterial(l),_.push(l)}for(let v=0,T=_.length;v<T;v++)t.associations.set(_[v],{meshes:n,primitives:v});if(_.length===1)return a.extensions&&tn(r,_[0],a),_[0];const p=new Gn;a.extensions&&tn(r,p,a),t.associations.set(p,{meshes:n});for(let v=0,T=_.length;v<T;v++)p.add(_[v]);return p})}loadCamera(n){let t;const i=this.json.cameras[n],r=i[i.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new bn(Is.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):i.type==="orthographic"&&(t=new Ti(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),yt(t,i),Promise.resolve(t)}loadSkin(n){const t=this.json.skins[n],i=[];for(let r=0,a=t.joints.length;r<a;r++)i.push(this._loadNodeShallow(t.joints[r]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(r){const a=r.pop(),o=r,c=[],f=[];for(let h=0,g=o.length;h<g;h++){const _=o[h];if(_){c.push(_);const p=new Vt;a!==null&&p.fromArray(a.array,h*16),f.push(p)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[h])}return new Ns(c,f)})}loadAnimation(n){const t=this.json,i=this,r=t.animations[n],a=r.name?r.name:"animation_"+n,o=[],c=[],f=[],h=[],g=[];for(let _=0,p=r.channels.length;_<p;_++){const v=r.channels[_],T=r.samplers[v.sampler],w=v.target,d=w.node,l=r.parameters!==void 0?r.parameters[T.input]:T.input,R=r.parameters!==void 0?r.parameters[T.output]:T.output;w.node!==void 0&&(o.push(this.getDependency("node",d)),c.push(this.getDependency("accessor",l)),f.push(this.getDependency("accessor",R)),h.push(T),g.push(w))}return Promise.all([Promise.all(o),Promise.all(c),Promise.all(f),Promise.all(h),Promise.all(g)]).then(function(_){const p=_[0],v=_[1],T=_[2],w=_[3],d=_[4],l=[];for(let C=0,E=p.length;C<E;C++){const L=p[C],M=v[C],D=T[C],m=w[C],x=d[C];if(L===void 0)continue;L.updateMatrix&&L.updateMatrix();const O=i._createAnimationTracks(L,M,D,m,x);if(O)for(let I=0;I<O.length;I++)l.push(O[I])}const R=new ys(a,void 0,l);return yt(R,r),R})}createNodeMesh(n){const t=this.json,i=this,r=t.nodes[n];return r.mesh===void 0?null:i.getDependency("mesh",r.mesh).then(function(a){const o=i._getNodeRef(i.meshCache,r.mesh,a);return r.weights!==void 0&&o.traverse(function(c){if(c.isMesh)for(let f=0,h=r.weights.length;f<h;f++)c.morphTargetInfluences[f]=r.weights[f]}),o})}loadNode(n){const t=this.json,i=this,r=t.nodes[n],a=i._loadNodeShallow(n),o=[],c=r.children||[];for(let h=0,g=c.length;h<g;h++)o.push(i.getDependency("node",c[h]));const f=r.skin===void 0?Promise.resolve(null):i.getDependency("skin",r.skin);return Promise.all([a,Promise.all(o),f]).then(function(h){const g=h[0],_=h[1],p=h[2];p!==null&&g.traverse(function(v){v.isSkinnedMesh&&v.bind(p,Sp)});for(let v=0,T=_.length;v<T;v++)g.add(_[v]);if(g.userData.pivot!==void 0&&_.length>0){const v=g.userData.pivot,T=_[0];g.pivot=new Ce().fromArray(v),g.position.x-=v[0],g.position.y-=v[1],g.position.z-=v[2],T.position.set(0,0,0),delete g.userData.pivot}return g})}_loadNodeShallow(n){const t=this.json,i=this.extensions,r=this;if(this.nodeCache[n]!==void 0)return this.nodeCache[n];const a=t.nodes[n],o=a.name?r.createUniqueName(a.name):"",c=[],f=r._invokeOne(function(h){return h.createNodeMesh&&h.createNodeMesh(n)});return f&&c.push(f),a.camera!==void 0&&c.push(r.getDependency("camera",a.camera).then(function(h){return r._getNodeRef(r.cameraCache,a.camera,h)})),r._invokeAll(function(h){return h.createNodeAttachment&&h.createNodeAttachment(n)}).forEach(function(h){c.push(h)}),this.nodeCache[n]=Promise.all(c).then(function(h){let g;if(a.isBone===!0?g=new Os:h.length>1?g=new Gn:h.length===1?g=h[0]:g=new wa,g!==h[0])for(let _=0,p=h.length;_<p;_++)g.add(h[_]);if(a.name&&(g.userData.name=a.name,g.name=o),yt(g,a),a.extensions&&tn(i,g,a),a.matrix!==void 0){const _=new Vt;_.fromArray(a.matrix),g.applyMatrix4(_)}else a.translation!==void 0&&g.position.fromArray(a.translation),a.rotation!==void 0&&g.quaternion.fromArray(a.rotation),a.scale!==void 0&&g.scale.fromArray(a.scale);if(!r.associations.has(g))r.associations.set(g,{});else if(a.mesh!==void 0&&r.meshCache.refs[a.mesh]>1){const _=r.associations.get(g);r.associations.set(g,{..._})}return r.associations.get(g).nodes=n,g}),this.nodeCache[n]}loadScene(n){const t=this.extensions,i=this.json.scenes[n],r=this,a=new Gn;i.name&&(a.name=r.createUniqueName(i.name)),yt(a,i),i.extensions&&tn(t,a,i);const o=i.nodes||[],c=[];for(let f=0,h=o.length;f<h;f++)c.push(r.getDependency("node",o[f]));return Promise.all(c).then(function(f){for(let g=0,_=f.length;g<_;g++){const p=f[g];p.parent!==null?a.add(Wa(p)):a.add(p)}const h=g=>{const _=new Map;for(const[p,v]of r.associations)(p instanceof ri||p instanceof zn)&&_.set(p,v);return g.traverse(p=>{const v=r.associations.get(p);v!=null&&_.set(p,v)}),_};return r.associations=h(a),a})}_createAnimationTracks(n,t,i,r,a){const o=[],c=n.name?n.name:n.uuid,f=[];function h(v){v.morphTargetInfluences&&f.push(v.name?v.name:v.uuid)}Zt[a.path]===Zt.weights?(h(n),n.isGroup&&n.children.forEach(h)):f.push(c);let g;switch(Zt[a.path]){case Zt.weights:g=Cr;break;case Zt.rotation:g=Pr;break;case Zt.translation:case Zt.scale:g=br;break;default:i.itemSize===1?g=Cr:g=br;break}const _=r.interpolation!==void 0?pp[r.interpolation]:Na,p=this._getArrayFromAccessor(i);for(let v=0,T=f.length;v<T;v++){const w=new g(f[v]+"."+Zt[a.path],t.array,p,_);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(w),o.push(w)}return o}_getArrayFromAccessor(n){let t=n.array;if(n.normalized){const i=Mi(t.constructor),r=new Float32Array(t.length);for(let a=0,o=t.length;a<o;a++)r[a]=t[a]*i;t=r}return t}_createCubicSplineTrackInterpolant(n){n.createInterpolant=function(i){const r=this instanceof Pr?dp:Ka;return new r(this.times,this.values,this.getValueSize()/3,i)},n.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function xp(e,n,t){const i=n.attributes,r=new Xn;if(i.POSITION!==void 0){const c=t.json.accessors[i.POSITION],f=c.min,h=c.max;if(f!==void 0&&h!==void 0){if(r.set(new Ce(f[0],f[1],f[2]),new Ce(h[0],h[1],h[2])),c.normalized){const g=Mi(pn[c.componentType]);r.min.multiplyScalar(g),r.max.multiplyScalar(g)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const a=n.targets;if(a!==void 0){const c=new Ce,f=new Ce;for(let h=0,g=a.length;h<g;h++){const _=a[h];if(_.POSITION!==void 0){const p=t.json.accessors[_.POSITION],v=p.min,T=p.max;if(v!==void 0&&T!==void 0){if(f.setX(Math.max(Math.abs(v[0]),Math.abs(T[0]))),f.setY(Math.max(Math.abs(v[1]),Math.abs(T[1]))),f.setZ(Math.max(Math.abs(v[2]),Math.abs(T[2]))),p.normalized){const w=Mi(pn[p.componentType]);f.multiplyScalar(w)}c.max(f)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(c)}e.boundingBox=r;const o=new Hs;r.getCenter(o.center),o.radius=r.min.distanceTo(r.max)/2,e.boundingSphere=o}function ra(e,n,t){const i=n.attributes,r=[];function a(o,c){return t.getDependency("accessor",o).then(function(f){e.setAttribute(c,f)})}for(const o in i){const c=xi[o]||o.toLowerCase();c in e.attributes||r.push(a(i[o],c))}if(n.indices!==void 0&&!e.index){const o=t.getDependency("accessor",n.indices).then(function(c){e.setIndex(c)});r.push(o)}return Je.workingColorSpace!==Pt&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Je.workingColorSpace}" not supported.`),yt(e,n),xp(e,n,t),Promise.all(r).then(function(){return n.targets!==void 0?mp(e,n.targets,t):e})}function Mp(){const e=new Lt({metalness:1,roughness:1,clearcoat:1,clearcoatRoughness:.085,bumpScale:.006});return e.customProgramCacheKey=()=>"studio-rmc-v2",e.onBeforeCompile=n=>{const t=Ue;n.fragmentShader=n.fragmentShader.replace("#include <clearcoat_normal_fragment_begin>",t.clearcoat_normal_fragment_begin.replace("nonPerturbedNormal","normalize(mix(nonPerturbedNormal, normal, 0.38))")).replace("#include <roughnessmap_fragment>",t.roughnessmap_fragment.replace("texelRoughness.g","texelRoughness.r")).replace("#include <metalnessmap_fragment>",t.metalnessmap_fragment.replace("texelMetalness.b","texelMetalness.g")).replace("#include <lights_physical_fragment>",t.lights_physical_fragment.replace("vClearcoatMapUv ).x","vClearcoatMapUv ).b"))},e}class Tp{stock=Mp();textures=[];textureSize="";die;flipY=!0;constructor(n){this.die=n}bind(n,t,i=!1){const r=this.die.bbox,a=n.albedoCanvas.width+"x"+n.albedoCanvas.height,o=[n.albedoCanvas,n.pbrCanvas,n.bumpCanvas],c=this.textureSize===a&&o.every((T,w)=>T===this.textures[w].image),f=o.map((T,w)=>{const d=c?this.textures[w]:new Vs(T);return d.flipY=this.flipY,d.needsUpdate=!0,d.colorSpace=w===0?on:nn,d.anisotropy=4,d.repeat.set(r.width/(r.width+2*t),r.height/(r.height+2*t)),d.offset.set((1-d.repeat.x)/2,(1-d.repeat.y)/2),d});c||this.textures.forEach(T=>T.dispose()),this.textureSize=a,this.textures=f;const[h,g,_]=f,p=this.stock,v=p.transparent!==i;p.transparent=i,p.alphaTest=i?.02:0,p.depthWrite=!i,p.map=h,p.metalnessMap=p.roughnessMap=p.clearcoatMap=g,p.bumpMap=_,(!c||v)&&(p.needsUpdate=!0)}releaseStock(){this.stock.dispose();for(const n of this.textures)n.dispose();this.textures=[]}}const Pi=64*1024**2,mt=Ks().int().min(0).max(Pi),Nt=e=>vi(e).max(32768),Ap=Rt({asset:Rt({version:Lr("2.0")}),buffers:vi(Rt({byteLength:mt})).length(1),bufferViews:Nt(Rt({buffer:Lr(0),byteOffset:mt.default(0),byteLength:mt,byteStride:mt.optional()})),accessors:Nt(Rt({bufferView:mt.optional(),byteOffset:mt.default(0),componentType:mt,count:mt,type:Xs()})),meshes:Nt(Rt({primitives:Nt(Rt({attributes:zs(mt),indices:mt.optional(),material:mt.optional()}))})),nodes:Nt(Rt({children:Nt(mt).optional(),mesh:mt.optional()})),scenes:Nt(Rt({nodes:Nt(mt).optional()})),scene:mt.optional(),images:vi(Rt({bufferView:mt,mimeType:Ws(["image/jpeg","image/png","image/webp"])})).max(128).default([]),materials:Nt(Rt({})).default([]),textures:Nt(Rt({source:mt.optional()})).default([])});function Ne(e,n="GLB 数据损坏或格式不受支持"){if(!e)throw new Error(n)}const Rp=new Set(["KHR_materials_unlit","KHR_texture_transform","KHR_materials_clearcoat","KHR_materials_ior","KHR_materials_specular","KHR_materials_emissive_strength","KHR_materials_transmission","KHR_materials_volume","KHR_materials_sheen","KHR_materials_iridescence","KHR_materials_anisotropy","KHR_mesh_quantization","KHR_lights_punctual","EXT_texture_webp"]);function bp(e){const n=[[e,0]];let t=0;for(;n.length;){const[i,r]=n.pop();if(Ne(++t<4e5&&r<40,"GLB 结构过大或过深"),typeof i=="number"&&Ne(Number.isFinite(i)),!(!i||typeof i!="object"))for(const[a,o]of Object.entries(i)){if(Ne(!["__proto__","prototype","constructor"].includes(a)),Ne(a.toLowerCase()!=="uri","GLB 仅允许内嵌二进制纹理，禁止外链"),a==="extensions"||a==="extensionsRequired"){Ne(o&&typeof o=="object");for(const c of Array.isArray(o)?o:Object.keys(o))Ne(Rp.has(c),"不支持的 GLB 扩展 "+String(c).slice(0,80))}n.push([o,r+1])}}}function Cp(e,n){const t=r=>e.getUint8(r),i=r=>e.getUint16(r);if(n==="image/png")return Ne(e.getUint32(0)===2303741511&&e.getUint32(4)===218765834&&e.getUint32(12)===1229472850),[e.getUint32(16),e.getUint32(20)];if(n==="image/webp"){if(Ne(e.getUint32(0)===1380533830&&e.getUint32(8)===1464156752&&e.getUint16(12)===22096),t(15)===88)return[1+(e.getUint32(24,!0)&16777215),1+(e.getUint32(27,!0)&16777215)];if(t(15)===76){const r=e.getUint32(21,!0);return[1+(r&16383),1+(r>>>14&16383)]}return[e.getUint16(26,!0)&16383,e.getUint16(28,!0)&16383]}Ne(i(0)===65496);for(let r=2;r+9<e.byteLength;){if(Ne(t(r)===255),[192,193,194].includes(t(r+1)))return[i(r+7),i(r+5)];r+=2+i(r+2)}throw new Error("GLB JPEG 文件头无效")}function qa(e){Ne(e.byteLength<=Pi,"GLB 不得超过 64 MiB"),Ne(e.byteLength>=32,"GLB 文件头不完整");const n=new DataView(e),t=l=>n.getUint32(l,!0);Ne(t(0)===1179937895&&t(4)===2&&t(8)===e.byteLength,"需要完整的 GLB 2.0 文件头");const i=t(12),r=28+i;Ne(t(16)===1313821514&&i>0&&i<=8*1024**2&&i%4===0&&r<=e.byteLength);const a=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(new Uint8Array(e,20,i)));bp(a),Ne(t(r-4)===5130562&&t(r-8)===e.byteLength-r&&e.byteLength%4===0);const o=Ap.safeParse(a);Ne(o.success);const c=o.data,f=c.buffers[0].byteLength;Ne(f<=e.byteLength-r&&e.byteLength-r-f<=3);for(const l of c.bufferViews)Ne(l.byteOffset+l.byteLength<=f);let h=0;for(const l of c.images){const R=c.bufferViews[l.bufferView];Ne(R);const[C,E]=Cp(new DataView(e,r+R.byteOffset,R.byteLength),l.mimeType);h+=C*E,Ne(C>0&&E>0&&C<=8192&&E<=8192&&h<=64*1024**2,"GLB 纹理解码尺寸超限")}const g=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),_=new Map([["SCALAR",1],["VEC2",2],["VEC3",3],["VEC4",4],["MAT2",4],["MAT3",9],["MAT4",16]]);let p=0;for(const l of c.accessors){const R=(g.get(l.componentType)??0)*(_.get(l.type)??0);if(Ne(R&&l.count&&(p+=l.count*R)<=192*1024**2,"GLB 顶点数据超限"),l.bufferView===void 0)continue;const C=c.bufferViews[l.bufferView];Ne(C);const E=C.byteStride??R;Ne(E>=R&&E<=252&&l.byteOffset+E*(l.count-1)+R<=C.byteLength)}let v=!1;for(const l of c.meshes)for(const R of l.primitives){const C=c.accessors[R.attributes.POSITION];if(Ne(C?.type==="VEC3"),R.attributes.TEXCOORD_0!==void 0){const E=c.accessors[R.attributes.TEXCOORD_0];Ne(E?.type==="VEC2"&&E.count===C.count),v=!0}R.indices!==void 0&&Ne(c.accessors[R.indices]?.type==="SCALAR"),R.material!==void 0&&Ne(R.material<c.materials.length)}Ne(v,"模型没有 TEXCOORD_0 UV 坐标");const T=new Set,w=new Set;function d(l,R){const C=c.nodes[l];Ne(C&&!T.has(l)&&R<=100,"GLB 场景节点无效或存在循环"),T.add(l),C.mesh!==void 0&&Ne(c.meshes[C.mesh]);for(const E of C.children??[])Ne(!w.has(E)),w.add(E),d(E,R+1)}Ne(c.scenes[c.scene??0]);for(const l of c.scenes){T.clear(),w.clear();for(const R of l.nodes??[])d(R,0)}return c}function Ya(e){const n=[];return e.traverse(t=>{t instanceof Ct&&n.push(t)}),n}function Li(e){const n=new Set,t=new Set,i=new Set,r=new Set,a=new Set;for(const o of e)o.traverse(c=>{if(c instanceof Ct||c instanceof Da||c instanceof Ia){t.add(c.geometry);for(const f of[c.material].flat())n.add(f)}c instanceof Ci&&a.add(c.skeleton)});for(const o of n){for(const c of Object.values(o))c instanceof zn&&i.add(c);o.dispose()}for(const o of i){const c=o.image;typeof c?.close=="function"&&r.add(c),o.dispose()}r.forEach(o=>o.close()),t.forEach(o=>o.dispose()),a.forEach(o=>o.dispose())}class Za{root;name;source;slots=[];scenes;refs=1;constructor(n,t,i,r){this.root=n,this.name=i,this.source=r,this.scenes=t,Ya(n).forEach((a,o)=>{a.geometry.getAttribute("uv")&&[a.material].flat().forEach((c,f)=>{this.slots.push({mesh:o,material:f,label:(a.name||"网格 "+(o+1))+" / "+(c.name||"材质 "+(f+1))})})})}retain(){Ne(this.refs>0,"模型已释放"),this.refs++}release(){this.refs>0&&--this.refs===0&&(Li(this.scenes),this.scenes=[],this.root.clear())}}async function Pp(e,n="样机.glb"){qa(e);const t=new ks,i=new Set;t.setURLModifier(r=>(Ne(r.startsWith("blob:"),"禁止加载外部纹理"),i.add(r),r));try{const r=await new kd(t).parseAsync(e,"");try{const a=new Za(r.scene,r.scenes,n,new Blob([e],{type:"model/gltf-binary"}));Ne(a.slots.length,"当前场景没有可用的 UV 材质槽");const c=new Xn().setFromObject(a.root).getSize(new Ce).length();return Ne(c>0&&Number.isFinite(c),"GLB 场景范围无效"),a}catch(a){throw Li(r.scenes),a}}finally{i.forEach(r=>URL.revokeObjectURL(r))}}class Lp extends Tp{group=new Gn;binding;disposed=!1;constructor(n,t){super(n),this.binding=t;const{asset:i,slot:r}=t,a=Wa(i.root),o=Ya(a)[r.mesh];Ne(o&&i.slots.includes(r)),i.retain(),this.flipY=!!t.flipV;const c=[o.material].flat()[r.material];this.stock.side=c.side,this.stock.alphaTest=0,Array.isArray(o.material)?(o.material=o.material.slice(),o.material[r.material]=this.stock):o.material=this.stock,this.group.add(a);const f=2/new Xn().setFromObject(a).getSize(new Ce).length();this.group.scale.setScalar(f)}setTextures(n,t){this.bind(n,t)}pose(){this.group.position.setScalar(0);const n=new Xn().setFromObject(this.group);return n.getCenter(this.group.position).negate(),this.group.updateMatrixWorld(!0),n.getSize(new Ce)}dispose(){this.disposed||(this.disposed=!0,this.group.traverse(n=>{n instanceof Ci&&n.skeleton.dispose()}),this.group.removeFromParent(),this.group.clear(),this.releaseStock(),this.binding.asset.release())}}const Ip=Object.freeze(Object.defineProperty({__proto__:null,GLB_LIMIT:Pi,GlbAsset:Za,GlbModel:Lp,disposeScenes:Li,parseGLB:Pp,validateGLB:qa},Symbol.toStringTag,{value:"Module"}));export{Lp as G,Dr as P,Dp as W,Tp as a,Ip as g};
