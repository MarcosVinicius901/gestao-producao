import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Text,View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StatusBar} from 'expo-status-bar';
import {initializeDatabase} from './src/db/database';
import {getToken} from './src/services/session';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import StockScreen from './src/screens/StockScreen';
import ProductionScreen from './src/screens/ProductionScreen';
import SalesScreen from './src/screens/SalesScreen';
import MoreScreen from './src/screens/MoreScreen';
import {colors} from './src/components/UI';
const Tab=createBottomTabNavigator();
export default function App(){const [ready,setReady]=useState(false);const [authenticated,setAuthenticated]=useState(false);useEffect(()=>{try{initializeDatabase();getToken().then(t=>{setAuthenticated(!!t);setReady(true);});}catch(e){setReady(true);}},[]);if(!ready)return <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={colors.purple}/><Text style={{marginTop:10}}>Preparando seu aplicativo...</Text></View>;return <><StatusBar style="dark"/>{!authenticated?<AuthScreen onAuthenticated={()=>setAuthenticated(true)}/>:<NavigationContainer><Tab.Navigator screenOptions={{headerShown:false,tabBarActiveTintColor:colors.accent,tabBarInactiveTintColor:'#888',tabBarLabelStyle:{fontSize:11,fontWeight:'700'},tabBarStyle:{height:62,paddingBottom:8,paddingTop:6,backgroundColor:'#fff'}}}><Tab.Screen name="Início" component={HomeScreen}/><Tab.Screen name="Produtos" component={ProductsScreen}/><Tab.Screen name="Estoque" component={StockScreen}/><Tab.Screen name="Produção" component={ProductionScreen}/><Tab.Screen name="Vendas" component={SalesScreen}/><Tab.Screen name="Mais">{()=> <MoreScreen onLogout={()=>setAuthenticated(false)}/>}</Tab.Screen></Tab.Navigator></NavigationContainer>}</>}
