import java.io.*;
import java.security.*;
import java.security.cert.X509Certificate;
import java.util.*;
import com.android.apksig.*;
class Sign {
 public static void main(String[] args)throws Exception{
 char[] pass=System.getenv("PASS").toCharArray();
 KeyStore k=KeyStore.getInstance("PKCS12");
 k.load(new FileInputStream("key.p12"),pass);
 ApkSigner.SignerConfig s=new ApkSigner.SignerConfig.Builder("game",(PrivateKey)k.getKey("game",pass),Collections.singletonList((X509Certificate)k.getCertificate("game"))).build();
 File out=new File("../Spielbucht-"+args[0]+".apk");
 new ApkSigner.Builder(Collections.singletonList(s)).setInputApk(new File("game.zip")).setOutputApk(out).build().sign();
 ApkVerifier.Result result=new ApkVerifier.Builder(out).build().verify();
 System.out.println("Verified "+result.isVerified()+result.getErrors());
 if(!result.isVerified())throw new Exception();
 }
}
