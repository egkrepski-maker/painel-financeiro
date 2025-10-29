// src/App.jsx
import React, { useEffect, useState } from 'react';
import { auth, provider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);

  // finance state
  const [entradas, setEntradas] = useState(5000);
  const [despesas, setDespesas] = useState(3200);
  const [investimentos, setInvestimentos] = useState(800);
  const [dividas, setDividas] = useState(1200);
  const [meta, setMeta] = useState(1000);
  const [categorias, setCategorias] = useState([
    { name: 'Moradia', value: 1200 },
    { name: 'Alimentação', value: 800 },
    { name: 'Transporte', value: 600 },
    { name: 'Lazer', value: 400 },
    { name: 'Outros', value: 200 }
  ]);
  const COLORS = ['#22c55e','#3b82f6','#f97316','#e11d48','#a855f7'];

  const saldo = entradas - despesas;
  const economia = saldo - investimentos;
  const progressoMeta = Math.min((economia / meta) * 100, 100);

  const dataMensal = [
    { mes: 'Jan', entradas: 4800, despesas: 3000 },
    { mes: 'Fev', entradas: 5200, despesas: 3500 },
    { mes: 'Mar', entradas: entradas, despesas: despesas },
  ];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        // try load user data
        try {
          const docRef = doc(db, 'users', u.uid);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            const obj = snap.data();
            if (obj.finances) {
              const f = obj.finances;
              setEntradas(f.entradas ?? entradas);
              setDespesas(f.despesas ?? despesas);
              setInvestimentos(f.investimentos ?? investimentos);
              setDividas(f.dividas ?? dividas);
              setMeta(f.meta ?? meta);
              setCategorias(f.categorias ?? categorias);
            }
          }
        } catch (err) {
          console.error('Erro ao carregar dados:', err);
        } finally {
          setDataLoaded(true);
        }
      }
    });
    return () => unsub();
  }, []);

  // save on changes (debounced naive)
  useEffect(() => {
    if (!user) return;
    const save = async () => {
      try {
        const docRef = doc(db, 'users', user.uid);
        await setDoc(docRef, {
          finances: { entradas, despesas, investimentos, dividas, meta, categorias }
        }, { merge: true });
      } catch (err) {
        console.error('Erro ao salvar:', err);
      }
    };
    // small timeout to avoid firing too quickly
    const t = setTimeout(save, 800);
    return () => clearTimeout(t);
  }, [user, entradas, despesas, investimentos, dividas, meta, categorias]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      alert('Erro no login: ' + err.message);
    }
  };
  const handleLogout = async () => {
    await signOut(auth);
  };

  if (loading) return <div className='centered'>Carregando...</div>;
  if (!user) {
    return (
      <div className='centered'>
        <motion.div initial={{opacity:0}} animate={{opacity:1}}>
          <h1>💰 Painel Financeiro — Entre com Google</h1>
          <p>Login com Google + salvamento na sua conta (Firestore)</p>
          <button className='btn' onClick={handleLogin}>Entrar com Google</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className='container'>
      <header className='header'>
        <h1>💰 Painel Financeiro Pessoal</h1>
        <div>
          <span>{user.displayName}</span>
          <button className='btn small' onClick={handleLogout}>Sair</button>
        </div>
      </header>

      <main className='grid'>
        <section className='card'>
          <h2>Resumo Geral</h2>
          <p>Entradas: <strong>R$ {entradas.toLocaleString()}</strong></p>
          <p>Despesas: <strong>R$ {despesas.toLocaleString()}</strong></p>
          <p>Investimentos: <strong>R$ {investimentos.toLocaleString()}</strong></p>
          <p>Dívidas: <strong>R$ {dividas.toLocaleString()}</strong></p>
          <p className='saldo'>💵 Saldo: <strong>R$ {saldo.toLocaleString()}</strong></p>
          <div className='row'>
            <label>Entradas</label>
            <input type='number' value={entradas} onChange={e=>setEntradas(Number(e.target.value))} />
          </div>
          <div className='row'>
            <label>Despesas</label>
            <input type='number' value={despesas} onChange={e=>setDespesas(Number(e.target.value))} />
          </div>
        </section>

        <section className='card'>
          <h2>Meta de Economia</h2>
          <p>Meta: R$ <input type='number' value={meta} onChange={e=>setMeta(Number(e.target.value))} /></p>
          <div className='progress'>
            <div className='progress-bar' style={{width: progressoMeta + '%'}}></div>
          </div>
          <p>Economia atual: <strong>R$ {economia.toLocaleString()}</strong> ({progressoMeta.toFixed(0)}%)</p>
        </section>

        <section className='card full'>
          <h2>Evolução Mensal</h2>
          <div style={{width:'100%', height:260}}>
            <ResponsiveContainer width='100%' height='100%'>
              <LineChart data={dataMensal}>
                <XAxis dataKey='mes' />
                <YAxis />
                <Tooltip />
                <Line type='monotone' dataKey='entradas' stroke='#22c55e' strokeWidth={2} />
                <Line type='monotone' dataKey='despesas' stroke='#ef4444' strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className='card full'>
          <h2>Distribuição de Despesas</h2>
          <div style={{width:'100%', height:260}}>
            <ResponsiveContainer width='100%' height='100%'>
              <PieChart>
                <Pie data={categorias} dataKey='value' nameKey='name' outerRadius={90} label>
                  {categorias.map((_, idx)=>(
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className='cats'>
            {categorias.map((c, i)=>(
              <div className='cat' key={i}>
                <input type='text' value={c.name} onChange={e=>{
                  const arr = [...categorias]; arr[i].name = e.target.value; setCategorias(arr);
                }} />
                <input type='number' value={c.value} onChange={e=>{
                  const arr = [...categorias]; arr[i].value = Number(e.target.value); setCategorias(arr);
                }} />
              </div>
            ))}
          </div>
        </section>

      </main>

      <footer className='footer'>
        <small>Dados salvos na sua conta Google (Firestore).</small>
      </footer>
    </div>
  );
}
