<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Framework extends Model
{
    use HasFactory;
    protected $fillable = ['libelle'];
    public function composants()
    {
        return $this->belongsToMany(Composant::class, 'composant_framework');
    }
}
