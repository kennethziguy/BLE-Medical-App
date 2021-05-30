import React,{useState,useEffect} from 'react'
import { View, 
    ScrollView,KeyboardAvoidingView,TouchableOpacity
} from 'react-native'

// import { TouchableOpacity } from 'react-native-gesture-handler';
import { Input,CheckBox,Overlay,Icon,Button,Text } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {USER_IS_PATIENT,USER_IS_PROVIDER} from '../../redux/actions/UserDataStorageActions/type'
import CentreAI from '../../components/CentreAI';
import  * as Permissions from 'expo-permissions';
import QRCodeScanner from 'react-native-qrcode-scanner';
import { RNCamera } from 'react-native-camera';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {connect} from 'react-redux'
import { scale } from 'react-native-size-matters';
import Hyperlink from 'react-native-hyperlink'
import { Linking } from 'react-native';
import Toast,{BaseToast} from 'react-native-toast-message';
import {validateEmail} from '../../model/Utils/validators'
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';

function RegistrationScreen(props) {
    const [firstname,setFirstName] = useState('');
    const [lastname,setLastName] = useState('');
    const [email,setEmail] = useState('')
    const [pssword,setpssword] = useState('');
    const [psswordSecure,setPsswordSecure] = useState(true)
    const [repeatPsswordSecure,setRepeatPsswordSecure] = useState(true)
    const [repeat_password,setRepeat_password] = useState('')
    const [registrationCode,setRegistrationCode] = useState('');
    const [isPatient,setIsPatient] = useState(false)
    const [isProvider,setIsProvider] = useState(false)
    const [isLoading,setIsLoading] = useState(false)
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.CAMERA, { ask: false });
    const [isScanning,setIsScanning] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [registrationError,setRegistionError] = useState(false)
    const [consentScreenVisible, setConsentScreenVisible] = useState(false);
    const [hasUserConsent,setHasUserConsent] = useState(false)
    const shadowOpt = {
        width:scale(304),
        height:scale(47),
        color:"#000",
        border:scale(3),
        radius:scale(15),
        opacity:0.5,
        x:2,
        y:6,
        style:{marginVertical:scale(5),alignSelf:"center",marginTop:scale(15)}
    }
  

      function getUserType(){
          if(isPatient === true)
            return USER_IS_PATIENT;
          else if(isProvider === true)
            return USER_IS_PROVIDER;
      }

      
      function scanQRCode(){
        askForPermission().then((boolean)=>{
            return Permissions.getAsync(Permissions.CAMERA)

        }).then((permission)=>{
           const {granted} = permission;

           if(granted === true){
            setIsScanning(true)

           }else{
               alert("You can manually enter your registration code or reactivate camera permission in your settings")
           }
 
        }).catch((err)=>{
            setIsScanning(false)
        })
      }

     


      const toastConfig = {
   
        error: ({ text1,text2, props, ...rest }) => (
          <BaseToast
            {...rest}
            style={props.style}
            contentContainerStyle={{ paddingHorizontal: scale(15) }}
            text1Style={{
              fontSize: scale(15),
              fontWeight: '400'
            }}
            text1={text1}
            text2={text2}
          />
        ),
        success:({ text1,text2, props, ...rest }) => (
            <BaseToast
              {...rest}
              style={props.style}
              contentContainerStyle={{ paddingHorizontal: scale(15) }}
              text1Style={{
                fontSize: scale(15),
                fontWeight: '400'
              }}
              text1={text1}
              text2={text2}
            />
          )
      
      };
      // Components
      function ScanScreen(props)  {
          const [visible, setVisible] = useState(isScanning === true?true:false);
        //   console.log("props",props)
         

       function onSuccess(e){
            console.log('QR code scanned!', e)
            console.log('QR code scanned!', e.data)
            console.log('QR code scanned!', typeof e.data)
            setRegistrationCode(e.data)
            setTimeout(()=>props.setIsScanning(false),300)
            
        };
      
        const toggleOverlay = () => {
            setVisible(!visible);
          };
       
          return (
            <Overlay isVisible={visible} overlayStyle={{backgroundColor:"black"}} onBackdropPress={toggleOverlay} onRequestClose={()=>setIsScanning(false)} onDismiss={()=>setIsScanning(false)}>
                <SafeAreaView style={{flex:1}}>
                <View style={{flex:1}}>
                <>
                             <Text style={{textAlign:"center",alignSelf:"center",fontSize:scale(32),color:"#8DC9AA",marginBottom:scale(10),marginTop:scale(20)}}>
                                Registration Code  
                            </Text>
                            <Text style={{textAlign:"center",alignSelf:"center",fontSize:scale(16),color:"white",marginBottom:scale(10)}}>
                                Scan QR code with your provider for your registration code  
                            </Text>

                       </>
                <QRCodeScanner
                 
                    onRead={onSuccess}
                    flashMode={RNCamera.Constants.FlashMode.off}
                    containerStyle={{backgroundColor:"black"}}
                    showMarker={true}
                    cameraStyle={{backgroundColor:"#C4C4C4"}}
                    fadeIn={true}
                    reactivate={true}
                    markerStyle={{borderColor:"white"}}
                    checkAndroid6Permissions={true}
                    
                />
                    <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#E5E1E6",width:scale(150), height:scale(48.39),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                    shadowColor:"#000",margin:scale(5),shadowOffset:{width:scale(0),height:scale(2)},
                    shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginBottom:scale(20)}}
                    title="Quit"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                        toggleOverlay()
                    }}
                    />
                </View>
                </SafeAreaView>
            </Overlay>
            
          );
     
      };

      function ConsentComponent(){

        const toggleOverlay = () => {
          setConsentScreenVisible(false);
        };
        return (
        <Overlay fullScreen={true} isVisible={consentScreenVisible} onBackdropPress={toggleOverlay} overlayStyle={{backgroundColor:"white"}}>
                <SafeAreaView style={{flex:1}}>
                <View style={{width:"100%",borderRadius:scale(20)}}>
          
          <ScrollView >
              <Text h3  style={{color:"#8DC9AA",textAlign:"center",marginBottom:scale(10),marginTop:scale(20),textDecorationLine:"underline"}}>TERMS OF SERVICE</Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2)}}>This Notice and Consent describes how medical information about you may be used and Disclosed by NumberOne AI, Inc., and how you can get access to this information. Please review this document carefully before consenting.</Text>

              <Text h4 style={{color:"#8DC9AA",fontSize:scale(16),marginTop:scale(30)}}>Patient Health Information (PHI)</Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(10)}}>
              Under federal law, your patient health information (PHI) is protected and confidential. 
              Patient health information (PHI) includes information about your symptoms, test results, diagnosis, treatment, biometrics such as heart 
              rate and heart rate variability, along with other related medical information. Your patient health information (PHI) also includes payment, 
              mailing address, billing and insurance information. We are committed to protect the privacy of your PHI.
              </Text>

              <Text h4 style={{color:"#8DC9AA",fontSize:scale(16),marginTop:scale(30)}}>How we use your patient health information (PHI)</Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(10)}}>
              This Notice and Consent of Privacy Practices (Notice) describes how we may use your PHI
               within our practice or network and disclose (share outside of our practice or network) your PHI to 
               carry out treatment, payment or health care operations, for administrative purposes, 
               for evaluation of the quality of care, and so forth. We may also share your PHI for other 
               purposes that are permitted or required by law. This Notice also describes your rights to access and 
               control your PHI. Under some circumstances we may be required to use or disclose your PHI without your consent.
              </Text>

              <Text h5 style={{color:"#8DC9AA",fontSize:scale(16),fontWeight:"bold",marginTop:scale(10)}}>Treatment: </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              We will use and disclose your PHI to provide you with medical treatment or services.
               We may also disclose your PHI to other health care providers who are participating in your treatment, 
               to pharmacists who are filling your prescriptions, to laboratories performing tests, and to family 
               members who are helping with your care, and so forth. 
              </Text>

              <Text h5 style={{color:"#8DC9AA",fontSize:scale(16),fontWeight:"bold",marginTop:scale(10)}}>Payment: </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
                  We may use and disclose your PHI for payment purposes. For example, we may need to obtain authorization
                  from your insurance company before providing certain types of treatment. We may submit bills and maintainù
                  records of payments from your health plan. PHI may be shared with the following: billing companies, insurance companies (health plans),
                  government agencies in order to assist with qualifications of benefits, or collection agencies.
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              We may use and disclose your PHI to perform various routine functions 
              (e.g. quality evaluations or records analysis, training students, 
              other health care providers or ancillary staff such as billing personnel, 
              to assist in resolving problems or complaints within the practice). 
              We may use your PHI to contact you to provide information about referrals, 
              for follow-up with lab results, to
              inquire about your health or for other reasons. We may share your PHI with Business Associates who assist us in performing routine operational functions, but we will always obtain assurances from them to protect your PHI the same as we do.
              </Text>
              <Text h5 style={{color:"#8DC9AA",fontSize:scale(16),fontWeight:"bold",marginTop:scale(10)}}>Special Situations that DO NOT require your permission: </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              We may be required by law to report gunshot wounds, 
              suspected abuse or neglect, and so on; we may be required to disclose vital statistics, 
              diseases, and similar information to public health authorities; 
              we may be required to disclose information for audits and similar activities, 
              in response to a subpoena or court order, or as required by law enforcement officials. 
              We may release information about you for worker’s compensation or similar programs to protect 
              your health or the health of others or for legitimate government needs, for approved medical research, 
              or to certain entities in the case of death. Your PHI may also be shared if you are an inmate or under 
              custody of the law which is necessary for your health or the health and safety of other individuals.
              </Text>

              <Text h5 style={{color:"#8DC9AA",fontSize:scale(16),fontWeight:"bold",marginTop:scale(10)}}>Military Activity and National Security:  </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              When the appropriate conditions apply, we may use or disclose PHI of individuals who are Armed Forces personnel for activities 
              deemed necessary by appropriate military command authorities, for the purpose of a determination by the Department of Veterans
              Affairs of your eligibility for benefits, or to foreign military authority if you are a member of that foreign military services. 
              In some situations, we may ask for your written authorization before using or disclosing any identifiable health information about you. 
              If you sign an authorization, you can later revoke the authorization.

              </Text>

              <Text h4 style={{color:"#8DC9AA",fontSize:scale(16),marginTop:scale(30)}}>Individual Rights</Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              You have certain rights with regard to your PHI, for example: Unless you object, we may share your PHI with friends or family members, 
              or other persons directly identified by you at the level they are involved in your care or payment of services. 
              If you are not present or able to agree/object, the healthcare provider using professional judgment will determine if it is in your
              best interest to share the information. We may use or disclose PHI to notify or assist in notifying a family member, 
              personal representative or any other person that is responsible for your care of your location, general condition or death. 
              We may use or disclose your PHI to an authorized public or private entity to assist in disaster relief efforts.
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              You may request restrictions on certain uses and disclosures of your PHI. We are not required to accept all restrictions. 
              If you pay in full for a treatment or service immediately, you can request that we not share this information with your medical 
              insurance provider or our Business Associates. 
              We will make every attempt to accommodate this request and, 
              if we cannot, we will tell you prior to the treatment. 
              You may ask us to communicate with you confidentially by, for example, 
              sending notices to a special address. In most cases, you have the right
               to get a copy of your PHI. There will be a charge for the copies.
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              If you believe information in your record is incorrect, or if important information is missing,
               you have the right to request that we amend the existing information by submitting a written request.
                You may request a list of instances where we have disclosed PHI about you for reasons other than treatment, 
                payment, or operations. The first request in a 12 month period is free.
                 There will be charges for additional reports. 
                 You have the right to obtain a paper copy of this Notice from us, upon request. 
                 We will provide you a copy of this Notice on the first day we treat you at our facility. 
                 In an emergency situation we will give you this Notice as soon as possible. 
                 You have the right to receive notification of any breach of your protected health information.
              </Text>
              
              <Text h4 style={{color:"#8DC9AA",fontSize:scale(16),marginTop:scale(30)}}>Our Legal Duty</Text>
             <Hyperlink linkStyle={ { color: '#2980b9',textDecorationLine:"underline"} } 
             onPress={(url)=>{
                 Linking.openURL(url)
                 .catch((err)=>{
                     console.log("Linking err",err)
                 })
             }}>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}} >
                  We are required by law to protect and maintain the privacy of your PHI, 
                  to provide this Notice about our legal duties and privacy practices regarding PHI, 
                  and to abide by the terms of the Notice currently in effect. We may update or change our privacy practices and policies at any time. 
                  Before we make a significant change in our policies, we will change our Notice and post the new Notice in the admissions area and on our website at www.numberone.ai.
                  You can also request a copy of our Notice at any time. If you are concerned about your privacy rights, 
                  or if you disagree with a decision we made about your records, you may contact the Privacy Office listed below. 

                  </Text>
             </Hyperlink>

              <Text h4 style={{color:"#8DC9AA",fontSize:scale(16),marginTop:scale(30)}}>Contact</Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(5)}}>
              If you have any questions, requests, or complaints, please contact:
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),marginTop:scale(10),margin:scale(2),fontStyle:"italic"}}>
              NumberOne AI, Inc.
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(1)}}>
              Attn: Privacy Office
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(1)}}>
              2618 San Miguel Drive
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(1)}}>
              #335
              </Text>
              <Text style={{color:"black",fontSize:scale(14),margin:scale(2),marginTop:scale(1)}}>
              Newport Beach, CA 92660
              </Text>
              <Text style={{color:"black",fontSize:scale(12),lineHeight:scale(20),margin:scale(2),marginTop:scale(1)}}>
              (949) 329-8045
              </Text>
              

             <View style={{flexDirection:"row",alignContent:"center",alignSelf:"center"}}>
             <Button 
                  TouchableComponent={TouchableOpacity}
                  buttonStyle={{backgroundColor:"#E5E1E6",width:scale(150), height:scale(48.39),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                  shadowColor:"#000",margin:scale(5),shadowOffset:{width:scale(0),height:scale(2)},
                  shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(10)}}
                  title="Decline"
                  titleStyle={{color:"black"}}
                  onPress={()=>{
                      setHasUserConsent(false)
                      setConsentScreenVisible(false)
                  }}
                  />
                   <Button 
                  TouchableComponent={TouchableOpacity}
                  buttonStyle={{backgroundColor:"#8DC9AA",width:scale(150), height:scale(48.39),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                  shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                  shadowOpacity:0.1,margin:scale(5),shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(10)}}
                  title="Consent"
                  titleStyle={{color:"black"}}
                  onPress={()=>{
                    setHasUserConsent(true)
                    setConsentScreenVisible(false)
                  }}
                  />
             </View>
          </ScrollView>

          
          
          </View>
                </SafeAreaView> 
        </Overlay>
        )
      }
    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
          <SafeAreaView style={{flex:1}}>
          {isScanning === true ? <ScanScreen setIsScanning={setIsScanning} navigation = {props.navigation}/>: <></>}
                <ConsentComponent/>
            <KeyboardAvoidingView style={{flex:1}} behavior="padding" enabled={true} >
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} >

                <CentreAIBack navigation ={props.navigation}/>
                   <Toast ref={(ref) => Toast.setRef(ref)} 
                   style={{backgroundColor:"black",position:"absolute",bottom:scale(100)}} 
                    config={toastConfig}
                   />

                    <Text style={{color:"white",fontSize:scale(21),textAlign:"center",marginTop:scale(-10)}}>Registration</Text>
          
              <Text style={{fontSize:scale(18),color:"white",padding:scale(10)}}>I am a:</Text>
            <View style={{flex:1,flexDirection:'row',justifyContent:"center",width:"100%",padding:scale(5)}}>
                <CheckBox
                title='Patient'
                checked={isPatient}
                containerStyle={{width:scale(120),backgroundColor:"#000000",borderColor:'#000000'}}
                textStyle={{fontSize:scale(18),color:isPatient===true?"#8DC9AA":"white"}}
                onPress={()=>{
                    if(isPatient === true){
                        setIsPatient(false)
                        setIsProvider(false)
                    }else{
                        setIsPatient(true)
                    setIsProvider(false)
                    }
                    
                }}
                uncheckedIcon={<Icon type='MaterialIcons' name='radio-button-unchecked' color="#C4C4C4"/>}
                checkedIcon={<Icon type='MaterialIcons' name='check-circle-outline' color="#8DC9AA"/>}
                />
                <CheckBox
                title='Provider'
                checked={isProvider}
                containerStyle={{width:scale(120),backgroundColor:"#000000",borderColor:'#000000'}}
                textStyle={{fontSize:scale(18),color:"white"}}
                onPress={()=>{
                   if(isProvider === true){
                    setIsPatient(false)
                    setIsProvider(false)
                   }else{
                    setIsPatient(false)
                    setIsProvider(true)
                   }
                }}
                checkedColor="#8DC9AA"
                textStyle={{fontSize:scale(18),color:isProvider===true?"#8DC9AA":"white"}}
                uncheckedIcon={<Icon type='MaterialIcons' name='radio-button-unchecked' color="#C4C4C4"/>}
                checkedIcon={<Icon type='MaterialIcons' name='check-circle-outline' color="#8DC9AA"/>}
                />
            </View>
            <Input
                placeholder={"First Name"} 
                inputStyle={{color:"black",height:scale(42)}}
                containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setFirstName(text)
                }}

                />
                <Input
                placeholder={"Last Name"} 
                inputStyle={{color:"black",height:scale(42)}}
                containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setLastName(text)
                }}
                />
                 <Input
                placeholder={"Email"} 
                inputStyle={{color:"black",height:scale(42)}}
                containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-5)}}
                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setEmail(text)
                }}
                errorMessage={email.length === 0?"":validateEmail(email) === false?"Invalid email address":""}
                errorStyle={{fontSize:scale(12)}}
                />
                <Input
                placeholder={'Set Password'} 
                inputStyle={{color:"black",height:scale(42)}}
                onChangeText={(text)=>{
                    setpssword(text)
                }}
                containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-5)}}
                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                rightIcon={
                    <TouchableOpacity onPress={()=>setPsswordSecure(!psswordSecure)}>
                        <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16),}}>Show</Text>
                    </TouchableOpacity>
                }
                errorMessage={pssword.length === 0? "":pssword.length < 6 ?"password must be at least 6 characters":pssword === repeat_password?'':"password must match"}
                errorStyle={{fontSize:scale(12)}}
                secureTextEntry={psswordSecure}
                />
                <Input
                placeholder={'Repeat Password'}
                errorMessage={repeat_password.length === 0?"":repeat_password.length<6?"password must be at least 6 characters":pssword === repeat_password?'':"password must match"}
                errorStyle={{fontSize:scale(12)}}
                inputStyle={{color:"black",height:scale(42)}}
                containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-5)}}
                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                rightIcon={
                    <TouchableOpacity onPress={()=>setRepeatPsswordSecure(!repeatPsswordSecure)}>
                        <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16),}}>Show</Text>
                    </TouchableOpacity>
                }
                onChangeText={(text)=>{
                    setRepeat_password(text)
                }}
                secureTextEntry={repeatPsswordSecure}
                
                />
                <Input
                placeholder={"Registration Code"} 
                inputStyle={{color:"black",height:scale(42)}}
                containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                onChangeText={(text)=>setRegistrationCode(text)}
                value={typeof registrationCode === "string"?registrationCode:""}
                rightIcon={
                    <TouchableOpacity style={{marginRight:scale(20),padding:scale(5)}} onPress={()=>scanQRCode()}>
                        <Icon
                        name='qrcode'
                        type='antdesign'
                        color='grey'
                        />
                    </TouchableOpacity>
                }/>
               
                   {hasUserConsent === false?
                    <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                       
                        buttonStyle={{backgroundColor:"#E3A69F",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2)}} 
                                onPress={()=>setConsentScreenVisible(!consentScreenVisible)}
                                title="Data Sharing Consent"
                                titleStyle={{color:"black"}}
                                />
                        
                    </BoxShadow>
                   : <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                       
                        buttonStyle={{backgroundColor:registrationError === false?"#8DC9AA":"#EA2F11",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2)}} 
                                onPress={()=>{
                                                //implement it with the registration code 
                                            if(firstname.length > 0 && lastname.length > 0 
                                                && validateEmail(email) === true && pssword === repeat_password 
                                                && pssword.length >= 6 && repeat_password.length >= 6
                                                && registrationCode.length > 0 && typeof getUserType() === "string" && registrationError === false)
                                                {
                                                    
                                                    if(isPatient){
                                                          
                                                                        props.navigation.navigate("RegisterationPatientProfileScreen",
                                                                        {
                                                                        firstname:firstname,
                                                                        lastname:lastname,
                                                                        email:email,
                                                                        pssword:pssword,
                                                                        registrationCode:registrationCode
                                                                        }
                                                                        );
                                                                    }else if(isProvider){
                                                                     
                                                                        props.navigation.navigate("RegisterationProviderProfileScreen",{
                                                                        firstname:firstname,
                                                                        lastname:lastname,
                                                                        email:email,
                                                                        pssword:pssword,
                                                                        registrationCode:registrationCode
                                                                        });
                                                                    }
                                                                                        
                                                }else{
                                                    Toast.show({
                                                        text1: 'Complete all fields',
                                                        text2:"All fields must be completed to continue",
                                                        position:"top",
                                                        visibilityTime: 4000,
                                                        type:"error",
                                                        autoHide:true,
                                                        props:{
                                                            style:{
                                                                position:"absolute",top:scale(40),borderLeftColor:'red'
                                                            }
                                                        }
                                                        });
                                                }
                                                     
                                            }}
                                title={registrationError === false?"Next":"Registration Failed"}
                                titleStyle={{color:registrationError === false?"black":"white"}}
                                loading={isLoading}

                                />
                        
                    </BoxShadow>}
          </ScrollView> 
            </KeyboardAvoidingView>
            <NoInternetModal visible={props.hasInternet}/> 
          </SafeAreaView>
        </View>
    )
}
const mapStateToProps = state =>({
    hasInternet: state.appStateObject.hasInternet
  })
export default connect(mapStateToProps,{update_internet_state})(RegistrationScreen)