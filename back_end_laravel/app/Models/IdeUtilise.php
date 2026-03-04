<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class IdeUtilise extends Model
{
    use HasFactory;
    protected $fillable = ['libelle_ide'];
    public function composants()
    {
        return $this->hasMany(Composant::class);
    }
}
