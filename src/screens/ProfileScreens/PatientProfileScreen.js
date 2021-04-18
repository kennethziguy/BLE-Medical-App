import React,{useState} from 'react'
import { View, Text,Image,ScrollView,TouchableOpacity,KeyboardAvoidingView } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {set_selected_provider, set_selected_provider_img, store_profile_picture, store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile, upload_profile_img} from '../../apis/userprofile/Profile'
import CentreAI from '../../components/CentreAI';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import * as ImagePicker from 'expo-image-picker';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';

function PatientProfileScreen(props) {
    const userManager = new MainUserManagement(props.userProfile);
    const [weight,setWeight] = useState(userManager.getSignedUser_weight());
    const [heightinFeet,setHeightinFeet] = useState(userManager.getSignedUser_height_in_feet());
    const [heightinInches,setHeightinInches] = useState(userManager.getSignedUser_height_in_inches());
    const [genderSelectedIndex,setGenderSelectedIndex] = useState(userManager.getSignedUser_gender());
    const [age,setAge] = useState(userManager.getSignedUser_age())
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [zipCode,setZipCode] = useState(userManager.getSignedUser_zip_code());
    const [country,setCountry] = useState(userManager.getSignedUser_country())
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [isLoading,setIsLoading] = useState(false)
    const [dropdownData,setDropdownData] = useState(getDropdownData())

    const selectedProvider = props.route.params === null || props.route.params === undefined? props.selectedProvider === null ||  props.selectedProvider === undefined?{}: props.selectedProvider:props.route.params.selectedProvider;
    const selectedProviderImg = props.route.params === null || props.route.params === undefined? props.selectedProviderImg === null || props.selectedProviderImg === undefined || props.selectedProviderImg === ""?"":props.selectedProviderImg :props.route.params.selectedProviderImg
    console.log("PatientProfileScreen: selectedProvider",selectedProvider)
    // console.log("PatientProfileScreen: selecntedProviderImg",selectedProviderImg)
    //Variables
    const genderButtons = ['Male', 'Female', 'Other'];
    const zipcodeRegex = /^[a-z0-9][a-z0-9\- ]{0,10}[a-z0-9]$/i;

    //Methods
    let openImagePickerAsync = async () => {
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
        if (permissionResult.granted === false) {
          console.log("Permission to access camera roll is required!");
          return;
        }
    
        let pickerResult = await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.4});
        if(pickerResult.base64 !== undefined)
            setProfilePicture(pickerResult.base64)
      }
    
      function getDropdownData(){
          const countries = Object.values(AreaOfService);
          const countryCodes = Object.keys(AreaOfService);
            const result = [];
          for(let i = 0; i < countries.length; i++){
            result.push({
            value:countryCodes[i],
            label:countries[i]
            })
          }
          return result
      }
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
            <CentreAI style={{flex:1,marginBottom:"-20%"}}/>
            <View style={{flex:3}}>
            
                <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                
                <View style={{backgroundColor:"#43464B",paddingBottom:20,margin:20}}>
                    <Text style={{fontSize:21,color:"white",textAlign:"center",paddingTop:5}}>Health Profile</Text> 
                    <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/dummy_profile_pic.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:20}}
                            size='large'
                            onPress={()=>openImagePickerAsync()}
                            />
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:10}}>{firstname + " " + lastname}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:2}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={firstname}
                        placeholder={"First Name"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10,marginTop:10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setFirstName(text)
                        }}
                    />
                    <Input
                    value={lastname}
                    placeholder={"Last Name"} 
                    inputStyle={{color:"black",height:42}}
                    containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setLastName(text)
                    }}
                    />
                    <Input
                        value = {zipCode}
                        placeholder={"Zip Code"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                                setZipCode(text)
                        }}
                        errorMessage={zipcodeRegex.test(zipCode) === true || zipCode.length === 0?'':"Invalid zip code"}
                        errorStyle={{fontSize:16,marginBottom:20}}
                    />
                  <Dropdown
                    label="Country"
                    data={dropdownData}
                    enableSearch
                    value={country}
                    onChange={(e)=>{
                        console.log("country selected",e)
                        setCountry(e)
                    }}
                    floating
                    animationIn='shake'
                    animationInTiming={1000}
                    rippleColor="#595959"
                    elevation={2}
                    showLoader={false}
                    textInputStyle={{height:42,paddingTop:1,paddingBottom:1,backgroundColor:"white",marginLeft:10,marginRight:10,borderRadius:7,marginTop:-10}}
                />
                   
                     <Divider style={{height:2,marginRight:30,marginLeft:30,marginTop:10}}/>
                        <View style={{flexDirection:"row",alignContent:"center",justifyContent:"center"}}>
                            <Text style={{color:"#8DC9AA",textAlignVertical:"center",marginTop:5,marginRight:10,marginLeft:10}}>Doctor</Text>
                            {Object.keys(selectedProvider).length > 0 && selectedProvider !== undefined?
                               <>
                               <Avatar
                                rounded
                                source={selectedProviderImg === undefined || selectedProviderImg === null ||selectedProviderImg === "" ?require("../../assets/icons/doctor.png"):{uri: `data:image/png;base64,${selectedProviderImg}`}}
                                containerStyle={{alignSelf:"center",marginTop:5,marginRight:10,marginLeft:10}}
                                size='small'
                            />
                            <Text style={{color:"white",textAlign:"center",marginTop:5,marginRight:10,marginLeft:10}}>{`Dr. ${selectedProvider.profile.first_name} ${selectedProvider.profile.last_name}\nCardiologist`}</Text>

                               </>:<></>}
                            <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:94, height:32,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                            shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10,marginRight:10,marginLeft:10}}
                            title="Choose"
                            titleStyle={{color:"black"}}
                            onPress={()=>{
                                if(zipcodeRegex.test(zipCode) === false || country.length === 0){
                                    alert("zip code and country are required")
                                    return;
                                }else{
                                    props.navigation.navigate("ChooseProviderScreen",{zipCode:zipCode,countryId:country})

                                }

                                
                            }}
                            />
                            
                        </View>
                     <Divider style={{height:2,marginRight:30,marginLeft:30,marginTop:10}}/>
                     <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:240, height:44,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                            shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10,marginRight:10,marginLeft:10}}
                            title="Emergency Information"
                            titleStyle={{color:"black"}}
                            />
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{flex:1,color:"#8DC9AA",margin:5,marginTop:12,justifyContent:"center",textAlign:"center"}}>Gender</Text>
                            <ButtonGroup
                                onPress={index=>{
                                    setGenderSelectedIndex(index)
                                }}
                                selectedIndex={genderSelectedIndex}
                                buttons={genderButtons}
                                containerStyle={{height: 30,flex:5}}
                                selectedButtonStyle={{backgroundColor:"#8DC9AA"}}
                                selectedTextStyle={{color:"black"}}
                                />
                        </View>
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{color:"#8DC9AA",margin:5,marginLeft:19,marginTop:12,paddingRight:30}}>Age</Text>
                            <Input
                                value={age}
                                placeholder={"45"}
                                inputStyle={{color:"black",height:42}}
                                onChangeText={(text)=>{
                                    if(!isNaN(text))
                                        setAge(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:79,height:29,marginBottom:20}}
                                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}} 
                                />
                        </View>
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{color:"#8DC9AA",margin:5,marginLeft:18,marginTop:12,paddingRight:15}}>Weight</Text>
                            <Input
                                value={weight}
                                placeholder={"195"}
                                inputStyle={{color:"black",height:42}}
                                onChangeText={(text)=>{
                                    if(!isNaN(text) )
                                        setWeight(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:79,height:29,marginBottom:20}}
                                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}/>

                            <Text style={{color:"white",margin:5,marginTop:12,fontSize:16}}>Pounds</Text>

                        </View>
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{color:"#8DC9AA",margin:5,marginTop:12,marginLeft:18,paddingRight:16}}>Height</Text>
                            <Input
                                value={heightinFeet}
                                placeholder={"5"}
                                inputStyle={{color:"black",height:42}}
                                onChangeText={(text)=>{
                                  
                                    if(!isNaN(text) )
                                        setHeightinFeet(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:79,height:29}}
                                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}
                                />
                                 <Text style={{color:"white",margin:5,marginTop:12,fontSize:16}}>Feet</Text>
                                 <Input
                                    value={heightinInches}
                                    placeholder={ "11"}
                                    inputStyle={{color:"black",height:42}}
                                    onChangeText={(text)=>{
                                        if(!isNaN(text))
                                            setHeightinInches(text)
                                    }}
                                    containerStyle={{alignSelf:"flex-start",width:79,height:29}}
                                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}
                                />
                                 <Text style={{color:"white",margin:5,marginTop:12,fontSize:16}}>Inches</Text>
                        </View>
                        
                    </View>
                </View>
                
               

                </ScrollView>
            
            </View>
           
         <View style={{flex:1,marginTop:7}}>
                <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                        title="Save"
                        titleStyle={{color:"black"}}
                        loading={isLoading}
                        onPress={()=>{
                            const updatedUserProfile = props.userProfile;
                                
                                    updatedUserProfile['first_name'] = firstname;   
                                    updatedUserProfile['last_name'] = lastname;  
                                    updatedUserProfile['zip_code'] = zipCode;
                                    updatedUserProfile['country'] = country;
                                    updatedUserProfile['gender'] = genderSelectedIndex;
                                    updatedUserProfile['age'] = age;
                                    updatedUserProfile['weight'] = weight;
                                    updatedUserProfile['height_in_feet'] = heightinFeet;
                                    updatedUserProfile['height_in_inches'] = heightinInches;
                            update_user_profile(updatedUserProfile,props.token).then(()=>{
                                return upload_profile_img(props.token,profilePicture)
                            }).then(()=>{
                                

                                store_user_information(updatedUserProfile)
                            store_profile_picture(profilePicture)
                           

                            set_selected_provider(selectedProvider)
                            set_selected_provider_img(selectedProviderImg)
                            }).finally(()=>{
                                setIsLoading(false)
                                props.navigation.goBack()
                            })
                            setIsLoading(true)
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10}}
                        title="Reset Password"
                        titleStyle={{color:"black"}}
                        onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}
                        
                        />
                    
 
           </View>
           <NoInternetModal visible={props.hasInternet}/> 
        </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    userSettings :state.userDataStorageObject.userSettings,
    token: state.authRespObject.token,
    hasInternet: state.appStateObject.hasInternet,
    profilePicture:state.userDataStorageObject.profilePicture,
    selectedProvider:state.userDataStorageObject.selectedProvider,
    selectedProviderImg:state.providerReducer.selectedProviderImg
})
export default connect(mapStateToProps,{
    updateUserSettings,
    store_user_information,
    update_auth_state,
    update_internet_state,
    store_profile_picture,
    set_selected_provider
})(PatientProfileScreen)